import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  UPLOADS_DIR,
  createPostRecord,
  createTargetRecord,
  deleteConnectedAccount,
  deletePostRecord,
  getAccountById,
  getAccountByPlatform,
  getOverviewSummary,
  getPostWithTargets,
  getTargetById,
  listCommentsForPost,
  listPostsWithTargets,
  listPublicAccounts,
  recomputePostStatus,
  updateTargetMetrics,
  updateTargetPublishResult,
  upsertPostComment,
  type PlatformId,
} from './server/db.ts';
import {
  buildOAuthAuthorizationUrl,
  getAppBaseUrl,
  getPlatformSetupStatus,
  handleOAuthCallback,
  publishToPlatform,
  replyToPlatformComment,
  syncTargetEngagement,
  type OAuthProvider,
} from './server/platforms.ts';

const PORT = Number(process.env.PORT) || 3000;
const MAX_UPLOAD_BYTES = 128 * 1024 * 1024; // 128 MB max for short-form & HD video

const ALLOWED_MIME_TO_EXT: Record<string, { ext: string; type: 'image' | 'video' }> = {
  'image/jpeg': { ext: 'jpg', type: 'image' },
  'image/png': { ext: 'png', type: 'image' },
  'image/webp': { ext: 'webp', type: 'image' },
  'video/mp4': { ext: 'mp4', type: 'video' },
  'video/quicktime': { ext: 'mov', type: 'video' },
  'video/webm': { ext: 'webm', type: 'video' },
};

const SAFE_MEDIA_FILENAME_RE = /^[a-f0-9-]+\.(jpg|png|webp|mp4|mov|webm)$/i;
const VALID_PROVIDERS: OAuthProvider[] = ['youtube', 'meta', 'tiktok'];
const VALID_PLATFORMS: PlatformId[] = ['youtube', 'instagram', 'facebook', 'tiktok'];

function resolveSafeUploadPath(filename: string): string | null {
  if (!SAFE_MEDIA_FILENAME_RE.test(filename)) return null;
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const info = ALLOWED_MIME_TO_EXT[file.mimetype];
    cb(null, `${crypto.randomUUID()}.${info ? info.ext : 'bin'}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(
        new Error(
          'Unsupported format. Allowed: JPEG, PNG, WebP photos and MP4, MOV, WebM videos.',
        ),
      );
      return;
    }
    cb(null, true);
  },
});

function renderOAuthPopupResult(ok: boolean, provider: string, message: string): string {
  const safePayload = JSON.stringify({
    type: ok ? 'OAUTH_AUTH_SUCCESS' : 'OAUTH_AUTH_ERROR',
    provider,
    message,
  }).replace(/</g, '\\u003c');

  const safeText = message
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${ok ? 'Connected' : 'Connection Error'} — BroadcastDesk</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #0f172a; background: #f8fafc; }
      .box { max-width: 420px; margin: 40px auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; }
      h2 { margin: 0 0 8px; font-size: 16px; }
      p { margin: 0; font-size: 14px; color: #475569; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="box">
      <h2>${ok ? 'Account connected' : 'Unable to connect account'}</h2>
      <p>${safeText}</p>
    </div>
    <script>
      if (window.opener) {
        window.opener.postMessage(${safePayload}, '*');
        setTimeout(function() { window.close(); }, ${ok ? 400 : 2800});
      }
    </script>
  </body>
</html>`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // --- Confined Media File Serving (Used by UI Previews & Instagram/TikTok PULL_FROM_URL) ---
  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    const safePath = resolveSafeUploadPath(filename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Media file not found' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(safePath);
  });

  // --- Config Status & OAuth URLs ---
  app.get('/api/config/status', (_req: Request, res: Response) => {
    res.json(getPlatformSetupStatus());
  });

  app.get('/api/auth/:provider/url', (req: Request, res: Response) => {
    const provider = String(req.params.provider || '') as OAuthProvider;
    if (!VALID_PROVIDERS.includes(provider)) {
      res.status(400).json({ error: 'Invalid OAuth provider' });
      return;
    }
    try {
      const fallbackOrigin = `${req.protocol}://${req.get('host')}`;
      const url = buildOAuthAuthorizationUrl(provider, fallbackOrigin);
      res.json({ url });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'OAuth provider is not configured',
      });
    }
  });

  // Handle both with and without trailing slash per OAuth guidelines
  app.get(
    ['/api/auth/:provider/callback', '/api/auth/:provider/callback/'],
    async (req: Request, res: Response) => {
      const provider = String(req.params.provider || '') as OAuthProvider;
      if (!VALID_PROVIDERS.includes(provider)) {
        res.status(400).send(renderOAuthPopupResult(false, provider, 'Invalid OAuth provider.'));
        return;
      }

      const errorParam =
        typeof req.query.error_description === 'string'
          ? req.query.error_description
          : typeof req.query.error === 'string'
            ? req.query.error
            : null;
      if (errorParam) {
        res.status(400).send(renderOAuthPopupResult(false, provider, errorParam));
        return;
      }

      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const state = typeof req.query.state === 'string' ? req.query.state : '';
      if (!code || !state) {
        res
          .status(400)
          .send(renderOAuthPopupResult(false, provider, 'Missing authorization code or state.'));
        return;
      }

      try {
        const fallbackOrigin = `${req.protocol}://${req.get('host')}`;
        const accounts = await handleOAuthCallback(provider, code, state, fallbackOrigin);
        res
          .status(200)
          .send(
            renderOAuthPopupResult(
              true,
              provider,
              `Connected ${accounts.map((a) => `${a.platform} (${a.display_name})`).join(', ')}. Closing window...`,
            ),
          );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'OAuth token exchange failed.';
        res.status(400).send(renderOAuthPopupResult(false, provider, msg));
      }
    },
  );

  // --- Connected Accounts ---
  app.get('/api/accounts', (_req: Request, res: Response) => {
    res.json({ accounts: listPublicAccounts() });
  });

  app.delete('/api/accounts/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const removed = deleteConnectedAccount(id);
    if (!removed) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Overview ---
  app.get('/api/overview', (_req: Request, res: Response) => {
    res.json(getOverviewSummary());
  });

  // --- Posts & Cross-Platform Publishing ---
  app.get('/api/posts', (_req: Request, res: Response) => {
    res.json({ posts: listPostsWithTargets() });
  });

  app.get('/api/posts/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const post = getPostWithTargets(id);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    res.json({
      post,
      comments: listCommentsForPost(id),
    });
  });

  app.post('/api/posts', (req: Request, res: Response) => {
    upload.single('media')(req, res, async (uploadErr) => {
      if (uploadErr) {
        res
          .status(400)
          .json({ error: uploadErr instanceof Error ? uploadErr.message : 'Media upload failed' });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Attach a photo (JPEG/PNG/WebP) or video (MP4/MOV/WebM).' });
        return;
      }

      const mimeInfo = ALLOWED_MIME_TO_EXT[file.mimetype];
      if (!mimeInfo) {
        fs.unlink(file.path, () => {});
        res.status(400).json({ error: 'Unsupported media format.' });
        return;
      }

      const title =
        typeof req.body?.title === 'string' && req.body.title.trim()
          ? req.body.title.trim()
          : file.originalname.replace(/\.[^.]+$/, '');
      const caption = typeof req.body?.caption === 'string' ? req.body.caption : '';
      const youtubePrivacy = ['public', 'unlisted', 'private'].includes(req.body?.youtubePrivacy)
        ? (req.body.youtubePrivacy as 'public' | 'unlisted' | 'private')
        : 'public';
      const tiktokMode = req.body?.tiktokMode === 'direct' ? 'direct' : 'inbox';
      const action: 'publish' | 'draft' = req.body?.action === 'draft' ? 'draft' : 'publish';

      let targetPlatforms: PlatformId[] = [];
      if (typeof req.body?.platforms === 'string') {
        try {
          const parsed = JSON.parse(req.body.platforms);
          if (Array.isArray(parsed)) {
            targetPlatforms = parsed.filter((p): p is PlatformId =>
              VALID_PLATFORMS.includes(p as PlatformId),
            );
          }
        } catch {
          targetPlatforms = [];
        }
      }

      let customCaptions: Partial<Record<PlatformId, string>> = {};
      if (typeof req.body?.customCaptions === 'string') {
        try {
          const parsed = JSON.parse(req.body.customCaptions);
          if (parsed && typeof parsed === 'object') {
            customCaptions = parsed as Partial<Record<PlatformId, string>>;
          }
        } catch {
          customCaptions = {};
        }
      }

      if (action === 'publish' && targetPlatforms.length === 0) {
        fs.unlink(file.path, () => {});
        res.status(400).json({ error: 'Select at least one social platform before publishing.' });
        return;
      }

      const post = createPostRecord({
        title,
        caption,
        media_type: mimeInfo.type,
        media_filename: file.filename,
        media_mime: file.mimetype,
        media_size: file.size,
        youtube_privacy: youtubePrivacy,
        tiktok_mode: tiktokMode,
        status: 'draft',
      });

      if (action === 'draft') {
        for (const platform of targetPlatforms) {
          const acc = getAccountByPlatform(platform);
          createTargetRecord({
            post_id: post.id,
            platform,
            account_id: acc?.id ?? null,
            account_name: acc?.display_name ?? `${platform} (not connected)`,
            custom_caption: customCaptions[platform]?.trim() || caption,
          });
        }
        res.status(201).json({ post: getPostWithTargets(post.id) });
        return;
      }

      const appBase = getAppBaseUrl() || `${req.protocol}://${req.get('host')}`;
      const publicMediaUrl = `${appBase}/api/media/${encodeURIComponent(file.filename)}`;

      // Publish across all selected platforms concurrently
      await Promise.all(
        targetPlatforms.map(async (platform) => {
          const acc = getAccountByPlatform(platform);
          const targetCaption = customCaptions[platform]?.trim() || caption;
          const target = createTargetRecord({
            post_id: post.id,
            platform,
            account_id: acc?.id ?? null,
            account_name: acc?.display_name ?? `${platform} (not connected)`,
            custom_caption: targetCaption,
          });

          if (!acc) {
            updateTargetPublishResult(target.id, {
              status: 'failed',
              errorMessage: `No ${platform} account connected. Connect your ${platform} handle in the Accounts tab first.`,
            });
            return;
          }

          try {
            const result = await publishToPlatform({
              account: acc,
              post,
              caption: targetCaption,
              mediaPath: file.path,
              publicMediaUrl,
            });
            updateTargetPublishResult(target.id, {
              status: 'published',
              externalPostId: result.externalPostId,
              permalinkUrl: result.permalinkUrl,
            });
          } catch (err) {
            updateTargetPublishResult(target.id, {
              status: 'failed',
              errorMessage:
                err instanceof Error ? err.message : `Failed to publish to ${platform}`,
            });
          }
        }),
      );

      recomputePostStatus(post.id);
      res.status(201).json({ post: getPostWithTargets(post.id) });
    });
  });

  // Publish or Retry a single target platform on an existing post/draft
  app.post('/api/posts/:id/targets/:targetId/publish', async (req: Request, res: Response) => {
    const postId = String(req.params.id || '');
    const targetId = String(req.params.targetId || '');
    const post = getPostWithTargets(postId);
    const target = getTargetById(targetId);

    if (!post || !target || target.post_id !== postId) {
      res.status(404).json({ error: 'Post or platform target not found' });
      return;
    }

    const account =
      (target.account_id ? getAccountById(target.account_id) : undefined) ||
      getAccountByPlatform(target.platform);

    if (!account) {
      res.status(400).json({
        error: `Connect your ${target.platform} account in the Accounts tab before publishing.`,
      });
      return;
    }

    const safePath = resolveSafeUploadPath(post.media_filename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Media file is no longer available on disk.' });
      return;
    }

    const appBase = getAppBaseUrl() || `${req.protocol}://${req.get('host')}`;
    const publicMediaUrl = `${appBase}/api/media/${encodeURIComponent(post.media_filename)}`;

    try {
      const result = await publishToPlatform({
        account,
        post,
        caption: target.custom_caption || post.caption,
        mediaPath: safePath,
        publicMediaUrl,
      });
      updateTargetPublishResult(target.id, {
        status: 'published',
        externalPostId: result.externalPostId,
        permalinkUrl: result.permalinkUrl,
      });
      recomputePostStatus(post.id);
      res.json({ post: getPostWithTargets(post.id) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : `Publish to ${target.platform} failed`;
      updateTargetPublishResult(target.id, { status: 'failed', errorMessage: msg });
      recomputePostStatus(post.id);
      res.status(502).json({ error: msg, post: getPostWithTargets(post.id) });
    }
  });

  // Sync live Views, Likes, Comments, and Shares from YouTube, Instagram, Facebook, TikTok
  app.post('/api/posts/:id/sync', async (req: Request, res: Response) => {
    const postId = String(req.params.id || '');
    const post = getPostWithTargets(postId);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    const errors: Array<{ platform: PlatformId; error: string }> = [];

    await Promise.all(
      post.targets
        .filter((t) => t.status === 'published' && t.external_post_id)
        .map(async (target) => {
          const account =
            (target.account_id ? getAccountById(target.account_id) : undefined) ||
            getAccountByPlatform(target.platform);
          if (!account) {
            errors.push({
              platform: target.platform,
              error: `Reconnect ${target.platform} to sync engagement metrics.`,
            });
            return;
          }
          try {
            const metrics = await syncTargetEngagement(account, target);
            updateTargetMetrics(target.id, metrics);
          } catch (err) {
            errors.push({
              platform: target.platform,
              error: err instanceof Error ? err.message : 'Sync failed',
            });
          }
        }),
    );

    res.json({
      post: getPostWithTargets(postId),
      comments: listCommentsForPost(postId),
      errors,
    });
  });

  // Reply directly to a YouTube, Instagram, or Facebook comment
  app.post('/api/posts/:id/comments/reply', async (req: Request, res: Response) => {
    const postId = String(req.params.id || '');
    const targetId = typeof req.body?.targetId === 'string' ? req.body.targetId : '';
    const externalCommentId =
      typeof req.body?.externalCommentId === 'string' ? req.body.externalCommentId : '';
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';

    if (!targetId || !externalCommentId || !body) {
      res.status(400).json({ error: 'Comment reference and reply text are required.' });
      return;
    }

    const target = getTargetById(targetId);
    if (!target || target.post_id !== postId) {
      res.status(404).json({ error: 'Published platform target not found.' });
      return;
    }

    const account =
      (target.account_id ? getAccountById(target.account_id) : undefined) ||
      getAccountByPlatform(target.platform);
    if (!account) {
      res.status(400).json({ error: `No connected ${target.platform} account available.` });
      return;
    }

    try {
      const replyExternalId = await replyToPlatformComment({
        account,
        platform: target.platform,
        externalCommentId,
        body,
      });

      upsertPostComment({
        post_id: postId,
        target_id: target.id,
        platform: target.platform,
        external_comment_id: replyExternalId,
        author_name: account.display_name,
        body,
        like_count: 0,
        direction: 'outbound',
      });

      res.status(201).json({ comments: listCommentsForPost(postId) });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to send comment reply',
      });
    }
  });

  app.delete('/api/posts/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const deleted = deletePostRecord(id);
    if (!deleted) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    const safePath = resolveSafeUploadPath(deleted.media_filename);
    if (safePath && fs.existsSync(safePath)) {
      fs.unlink(safePath, () => {});
    }
    res.json({ ok: true });
  });

  // --- Frontend Mounting (Vite in Dev, Static dist/ in Production) ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BroadcastDesk server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BroadcastDesk server:', err);
  process.exit(1);
});
