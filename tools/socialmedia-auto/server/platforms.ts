import crypto from 'crypto';
import fs from 'fs/promises';
import {
  updateAccountTokens,
  upsertConnectedAccount,
  upsertPostComment,
  type ConnectedAccountRow,
  type PlatformId,
  type PostRow,
  type PostTargetRow,
  type PublicAccount,
} from './db.ts';

export type OAuthProvider = 'youtube' | 'meta' | 'tiktok';

export interface PlatformSetupStatus {
  youtubeConfigured: boolean;
  metaConfigured: boolean;
  tiktokConfigured: boolean;
  appUrl: string;
  callbacks: {
    youtube: string;
    meta: string;
    tiktok: string;
  };
}

interface PendingOAuthState {
  provider: OAuthProvider;
  codeVerifier?: string;
  createdAt: number;
}

const pendingStates = new Map<string, PendingOAuthState>();
const STATE_TTL_MS = 10 * 60 * 1000;
const META_GRAPH_VERSION = 'v21.0';

function pruneExpiredStates() {
  const cutoff = Date.now() - STATE_TTL_MS;
  for (const [key, val] of pendingStates.entries()) {
    if (val.createdAt < cutoff) pendingStates.delete(key);
  }
}

export function getAppBaseUrl(): string {
  return (process.env.APP_URL || '').trim().replace(/\/+$/, '');
}

export function getCallbackUrl(provider: OAuthProvider): string {
  const base = getAppBaseUrl();
  const suffix = `/api/auth/${provider}/callback`;
  return base ? `${base}${suffix}` : suffix;
}

export function getPlatformSetupStatus(): PlatformSetupStatus {
  return {
    youtubeConfigured: Boolean(
      (process.env.YOUTUBE_CLIENT_ID || '').trim() &&
        (process.env.YOUTUBE_CLIENT_SECRET || '').trim(),
    ),
    metaConfigured: Boolean(
      (process.env.META_APP_ID || '').trim() &&
        (process.env.META_APP_SECRET || '').trim(),
    ),
    tiktokConfigured: Boolean(
      (process.env.TIKTOK_CLIENT_KEY || '').trim() &&
        (process.env.TIKTOK_CLIENT_SECRET || '').trim(),
    ),
    appUrl: getAppBaseUrl(),
    callbacks: {
      youtube: getCallbackUrl('youtube'),
      meta: getCallbackUrl('meta'),
      tiktok: getCallbackUrl('tiktok'),
    },
  };
}

function createPkcePair() {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export function buildOAuthAuthorizationUrl(provider: OAuthProvider, fallbackOrigin?: string): string {
  pruneExpiredStates();
  const base = getAppBaseUrl() || (fallbackOrigin || '').replace(/\/+$/, '');
  const redirectUri = `${base}/api/auth/${provider}/callback`;
  const state = crypto.randomBytes(24).toString('hex');

  if (provider === 'youtube') {
    const clientId = (process.env.YOUTUBE_CLIENT_ID || '').trim();
    if (!clientId) {
      throw new Error('YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET must be set in Settings -> Secrets.');
    }
    pendingStates.set(state, { provider, createdAt: Date.now() });
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: [
        'https://www.googleapis.com/auth/youtube.upload',
        'https://www.googleapis.com/auth/youtube.force-ssl',
        'https://www.googleapis.com/auth/youtube.readonly',
      ].join(' '),
      access_type: 'offline',
      prompt: 'consent',
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (provider === 'meta') {
    const appId = (process.env.META_APP_ID || '').trim();
    if (!appId) {
      throw new Error('META_APP_ID and META_APP_SECRET must be set in Settings -> Secrets.');
    }
    pendingStates.set(state, { provider, createdAt: Date.now() });
    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: [
        'pages_show_list',
        'pages_read_engagement',
        'pages_manage_posts',
        'instagram_basic',
        'instagram_content_publish',
        'instagram_manage_comments',
      ].join(','),
      state,
    });
    return `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth?${params.toString()}`;
  }

  if (provider === 'tiktok') {
    const clientKey = (process.env.TIKTOK_CLIENT_KEY || '').trim();
    if (!clientKey) {
      throw new Error('TIKTOK_CLIENT_KEY and TIKTOK_CLIENT_SECRET must be set in Settings -> Secrets.');
    }
    const { verifier, challenge } = createPkcePair();
    pendingStates.set(state, { provider, codeVerifier: verifier, createdAt: Date.now() });
    const params = new URLSearchParams({
      client_key: clientKey,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'user.info.basic,video.list,video.upload,video.publish',
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    });
    return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;
  }

  throw new Error(`Unsupported OAuth provider: ${provider}`);
}

export function consumeOAuthState(provider: OAuthProvider, state: string): PendingOAuthState {
  pruneExpiredStates();
  const entry = pendingStates.get(state);
  if (!entry || entry.provider !== provider) {
    throw new Error('Invalid or expired OAuth state parameter. Please try connecting again.');
  }
  pendingStates.delete(state);
  return entry;
}

async function parseJsonOrThrow<T>(res: Response, label: string): Promise<T> {
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    if (!res.ok) throw new Error(`${label} HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  if (!res.ok) {
    const errObj = json.error as { message?: string; description?: string } | string | undefined;
    const msg =
      typeof errObj === 'string'
        ? errObj
        : errObj?.message ||
          errObj?.description ||
          (typeof json.error_description === 'string' ? json.error_description : null) ||
          `${label} failed with HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json as T;
}

// --- OAuth Callback Token Exchanges ---

export async function handleOAuthCallback(
  provider: OAuthProvider,
  code: string,
  state: string,
  fallbackOrigin?: string,
): Promise<PublicAccount[]> {
  const stateEntry = consumeOAuthState(provider, state);
  const base = getAppBaseUrl() || (fallbackOrigin || '').replace(/\/+$/, '');
  const redirectUri = `${base}/api/auth/${provider}/callback`;

  if (provider === 'youtube') {
    const clientId = (process.env.YOUTUBE_CLIENT_ID || '').trim();
    const clientSecret = (process.env.YOUTUBE_CLIENT_SECRET || '').trim();
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokens = await parseJsonOrThrow<{
      access_token: string;
      refresh_token?: string;
      expires_in?: number;
    }>(tokenRes, 'Google OAuth');

    const channelRes = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
      { headers: { Authorization: `Bearer ${tokens.access_token}` } },
    );
    const channelData = await parseJsonOrThrow<{
      items?: Array<{
        id: string;
        snippet?: { title?: string; customUrl?: string; thumbnails?: { default?: { url?: string } } };
      }>;
    }>(channelRes, 'YouTube Channel Lookup');

    const channel = channelData.items?.[0];
    if (!channel) {
      throw new Error('No YouTube channel found on this Google account.');
    }

    const expiresAt = tokens.expires_in
      ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
      : null;

    const saved = upsertConnectedAccount({
      platform: 'youtube',
      external_account_id: channel.id,
      handle: channel.snippet?.customUrl || channel.id,
      display_name: channel.snippet?.title || 'YouTube Channel',
      avatar_url: channel.snippet?.thumbnails?.default?.url || null,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || null,
      token_expires_at: expiresAt,
    });
    return [saved];
  }

  if (provider === 'meta') {
    const appId = (process.env.META_APP_ID || '').trim();
    const appSecret = (process.env.META_APP_SECRET || '').trim();

    const tokenUrl = new URL(`https://graph.facebook.com/${META_GRAPH_VERSION}/oauth/access_token`);
    tokenUrl.searchParams.set('client_id', appId);
    tokenUrl.searchParams.set('client_secret', appSecret);
    tokenUrl.searchParams.set('redirect_uri', redirectUri);
    tokenUrl.searchParams.set('code', code);

    const shortRes = await fetch(tokenUrl);
    const shortData = await parseJsonOrThrow<{ access_token: string; expires_in?: number }>(
      shortRes,
      'Meta OAuth',
    );

    // Exchange for 60-day long-lived user token
    let userAccessToken = shortData.access_token;
    let expiresAt: string | null = shortData.expires_in
      ? new Date(Date.now() + shortData.expires_in * 1000).toISOString()
      : null;
    try {
      const longUrl = new URL(`https://graph.facebook.com/${META_GRAPH_VERSION}/oauth/access_token`);
      longUrl.searchParams.set('grant_type', 'fb_exchange_token');
      longUrl.searchParams.set('client_id', appId);
      longUrl.searchParams.set('client_secret', appSecret);
      longUrl.searchParams.set('fb_exchange_token', shortData.access_token);
      const longRes = await fetch(longUrl);
      const longData = await parseJsonOrThrow<{ access_token: string; expires_in?: number }>(
        longRes,
        'Meta Long-Lived Token',
      );
      userAccessToken = longData.access_token;
      if (longData.expires_in) {
        expiresAt = new Date(Date.now() + longData.expires_in * 1000).toISOString();
      }
    } catch {
      // Keep short-lived token if long-lived exchange isn't available
    }

    // Fetch managed Facebook Pages and any linked Instagram Business/Creator accounts
    const pagesUrl = new URL(`https://graph.facebook.com/${META_GRAPH_VERSION}/me/accounts`);
    pagesUrl.searchParams.set(
      'fields',
      'id,name,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}',
    );
    pagesUrl.searchParams.set('access_token', userAccessToken);

    const pagesRes = await fetch(pagesUrl);
    const pagesData = await parseJsonOrThrow<{
      data?: Array<{
        id: string;
        name: string;
        access_token: string;
        picture?: { data?: { url?: string } };
        instagram_business_account?: {
          id: string;
          username?: string;
          name?: string;
          profile_picture_url?: string;
        };
      }>;
    }>(pagesRes, 'Meta Pages Lookup');

    const pages = pagesData.data || [];
    if (pages.length === 0) {
      throw new Error(
        'No Facebook Pages found on this account. Create a Facebook Page and link your Instagram Business/Creator account to it first.',
      );
    }

    const connected: PublicAccount[] = [];
    for (const page of pages) {
      connected.push(
        upsertConnectedAccount({
          platform: 'facebook',
          external_account_id: page.id,
          handle: page.name,
          display_name: page.name,
          avatar_url: page.picture?.data?.url || null,
          access_token: page.access_token,
          token_expires_at: expiresAt,
          metadata: { pageId: page.id },
        }),
      );

      const ig = page.instagram_business_account;
      if (ig?.id) {
        connected.push(
          upsertConnectedAccount({
            platform: 'instagram',
            external_account_id: ig.id,
            handle: ig.username ? `@${ig.username}` : ig.id,
            display_name: ig.name || (ig.username ? `@${ig.username}` : 'Instagram Account'),
            avatar_url: ig.profile_picture_url || null,
            access_token: page.access_token,
            token_expires_at: expiresAt,
            metadata: { linkedPageId: page.id },
          }),
        );
      }
    }

    return connected;
  }

  if (provider === 'tiktok') {
    const clientKey = (process.env.TIKTOK_CLIENT_KEY || '').trim();
    const clientSecret = (process.env.TIKTOK_CLIENT_SECRET || '').trim();

    const tokenRes = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
        code_verifier: stateEntry.codeVerifier || '',
      }),
    });
    const tokens = await parseJsonOrThrow<{
      access_token: string;
      refresh_token?: string;
      expires_in?: number;
      open_id?: string;
    }>(tokenRes, 'TikTok OAuth');

    let displayName = 'TikTok Creator';
    let handle = tokens.open_id || 'tiktok';
    let avatarUrl: string | null = null;
    try {
      const userRes = await fetch(
        'https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username,avatar_url',
        { headers: { Authorization: `Bearer ${tokens.access_token}` } },
      );
      const userData = await parseJsonOrThrow<{
        data?: { user?: { open_id?: string; display_name?: string; username?: string; avatar_url?: string } };
      }>(userRes, 'TikTok User Info');
      const u = userData.data?.user;
      if (u) {
        displayName = u.display_name || u.username || displayName;
        handle = u.username ? `@${u.username}` : u.open_id || handle;
        avatarUrl = u.avatar_url || null;
      }
    } catch {
      // Fallback to open_id if profile fields are restricted
    }

    const expiresAt = tokens.expires_in
      ? new Date(Date.now() + tokens.expires_in * 1000).toISOString()
      : null;

    const saved = upsertConnectedAccount({
      platform: 'tiktok',
      external_account_id: tokens.open_id || crypto.randomUUID(),
      handle,
      display_name: displayName,
      avatar_url: avatarUrl,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || null,
      token_expires_at: expiresAt,
    });
    return [saved];
  }

  throw new Error(`Unsupported provider ${provider}`);
}

// --- Automatic Token Refresh ---

async function ensureValidAccessToken(account: ConnectedAccountRow): Promise<string> {
  if (!account.token_expires_at) return account.access_token;
  const expiresMs = new Date(account.token_expires_at).getTime();
  if (Number.isNaN(expiresMs) || expiresMs - Date.now() > 2 * 60 * 1000) {
    return account.access_token;
  }

  if (account.platform === 'youtube' && account.refresh_token) {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: (process.env.YOUTUBE_CLIENT_ID || '').trim(),
        client_secret: (process.env.YOUTUBE_CLIENT_SECRET || '').trim(),
        refresh_token: account.refresh_token,
        grant_type: 'refresh_token',
      }),
    });
    const data = await parseJsonOrThrow<{ access_token: string; expires_in?: number }>(
      res,
      'YouTube Token Refresh',
    );
    const nextExpiry = data.expires_in
      ? new Date(Date.now() + data.expires_in * 1000).toISOString()
      : null;
    updateAccountTokens(account.id, data.access_token, null, nextExpiry);
    return data.access_token;
  }

  if (account.platform === 'tiktok' && account.refresh_token) {
    const res = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: (process.env.TIKTOK_CLIENT_KEY || '').trim(),
        client_secret: (process.env.TIKTOK_CLIENT_SECRET || '').trim(),
        grant_type: 'refresh_token',
        refresh_token: account.refresh_token,
      }),
    });
    const data = await parseJsonOrThrow<{
      access_token: string;
      refresh_token?: string;
      expires_in?: number;
    }>(res, 'TikTok Token Refresh');
    const nextExpiry = data.expires_in
      ? new Date(Date.now() + data.expires_in * 1000).toISOString()
      : null;
    updateAccountTokens(account.id, data.access_token, data.refresh_token || null, nextExpiry);
    return data.access_token;
  }

  return account.access_token;
}

// --- Multi-Platform Publishing ---

export async function publishToPlatform(params: {
  account: ConnectedAccountRow;
  post: PostRow;
  caption: string;
  mediaPath: string;
  publicMediaUrl: string;
}): Promise<{ externalPostId: string; permalinkUrl: string | null }> {
  const { account, post, caption, mediaPath, publicMediaUrl } = params;
  const accessToken = await ensureValidAccessToken(account);
  const fileBuffer = await fs.readFile(mediaPath);

  // 1. YouTube Data API v3 (Resumable Video Upload)
  if (account.platform === 'youtube') {
    if (post.media_type !== 'video') {
      throw new Error('YouTube Data API only supports video uploads (MP4/MOV), not static photos.');
    }

    const initRes = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(fileBuffer.byteLength),
          'X-Upload-Content-Type': post.media_mime,
        },
        body: JSON.stringify({
          snippet: {
            title: post.title.slice(0, 100),
            description: caption || post.title,
            categoryId: '22',
          },
          status: {
            privacyStatus: post.youtube_privacy || 'public',
            selfDeclaredMadeForKids: false,
          },
        }),
      },
    );

    if (!initRes.ok) {
      await parseJsonOrThrow(initRes, 'YouTube Upload Init');
    }

    const uploadUrl = initRes.headers.get('location');
    if (!uploadUrl) {
      throw new Error('YouTube did not return a resumable upload session URL.');
    }

    const uploadRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': post.media_mime,
        'Content-Length': String(fileBuffer.byteLength),
      },
      body: fileBuffer,
    });

    const uploaded = await parseJsonOrThrow<{ id?: string }>(uploadRes, 'YouTube Video Upload');
    if (!uploaded.id) {
      throw new Error('YouTube upload completed without returning a video ID.');
    }

    return {
      externalPostId: uploaded.id,
      permalinkUrl: `https://www.youtube.com/watch?v=${uploaded.id}`,
    };
  }

  // 2. Facebook Page (Graph API v21.0 Direct Multipart Photo / Video Upload)
  if (account.platform === 'facebook') {
    const form = new FormData();
    const blob = new Blob([fileBuffer], { type: post.media_mime });
    form.append('source', blob, post.media_filename);
    form.append('access_token', accessToken);

    if (post.media_type === 'image') {
      form.append('message', caption || post.title);
      const res = await fetch(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(account.external_account_id)}/photos`,
        { method: 'POST', body: form },
      );
      const data = await parseJsonOrThrow<{ id?: string; post_id?: string }>(
        res,
        'Facebook Photo Publish',
      );
      const externalId = data.post_id || data.id;
      if (!externalId) throw new Error('Facebook did not return a post ID.');
      return {
        externalPostId: externalId,
        permalinkUrl: `https://www.facebook.com/${externalId}`,
      };
    } else {
      form.append('title', post.title.slice(0, 100));
      form.append('description', caption || post.title);
      const res = await fetch(
        `https://graph-video.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(account.external_account_id)}/videos`,
        { method: 'POST', body: form },
      );
      const data = await parseJsonOrThrow<{ id?: string }>(res, 'Facebook Video Publish');
      if (!data.id) throw new Error('Facebook did not return a video ID.');
      return {
        externalPostId: data.id,
        permalinkUrl: `https://www.facebook.com/${account.external_account_id}/videos/${data.id}`,
      };
    }
  }

  // 3. Instagram Graph API (3-Step Container -> Poll -> Publish)
  if (account.platform === 'instagram') {
    if (!publicMediaUrl.startsWith('https://')) {
      throw new Error(
        'Instagram Graph API requires a publicly reachable HTTPS media URL (ensure APP_URL is set).',
      );
    }

    const createPayload = new URLSearchParams({
      caption: caption || post.title,
      access_token: accessToken,
    });

    if (post.media_type === 'image') {
      createPayload.set('image_url', publicMediaUrl);
    } else {
      createPayload.set('media_type', 'REELS');
      createPayload.set('video_url', publicMediaUrl);
      createPayload.set('share_to_feed', 'true');
    }

    const containerRes = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(account.external_account_id)}/media`,
      { method: 'POST', body: createPayload },
    );
    const container = await parseJsonOrThrow<{ id?: string }>(
      containerRes,
      'Instagram Media Container',
    );
    if (!container.id) throw new Error('Instagram did not return a container ID.');

    // Poll until container finishes processing (essential for Reels)
    const maxPolls = post.media_type === 'video' ? 18 : 6;
    for (let i = 0; i < maxPolls; i++) {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      const statusUrl = new URL(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(container.id)}`,
      );
      statusUrl.searchParams.set('fields', 'status_code,status');
      statusUrl.searchParams.set('access_token', accessToken);
      const statusRes = await fetch(statusUrl);
      const statusData = await parseJsonOrThrow<{ status_code?: string; status?: string }>(
        statusRes,
        'Instagram Container Status',
      );
      if (statusData.status_code === 'FINISHED') break;
      if (statusData.status_code === 'ERROR' || statusData.status_code === 'EXPIRED') {
        throw new Error(`Instagram media processing failed: ${statusData.status || statusData.status_code}`);
      }
    }

    const publishRes = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(account.external_account_id)}/media_publish`,
      {
        method: 'POST',
        body: new URLSearchParams({
          creation_id: container.id,
          access_token: accessToken,
        }),
      },
    );
    const published = await parseJsonOrThrow<{ id?: string }>(publishRes, 'Instagram Publish');
    if (!published.id) throw new Error('Instagram publish did not return a media ID.');

    let permalink: string | null = null;
    try {
      const linkUrl = new URL(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(published.id)}`,
      );
      linkUrl.searchParams.set('fields', 'permalink');
      linkUrl.searchParams.set('access_token', accessToken);
      const linkRes = await fetch(linkUrl);
      const linkData = await parseJsonOrThrow<{ permalink?: string }>(linkRes, 'Instagram Permalink');
      permalink = linkData.permalink || null;
    } catch {
      // Optional permalink lookup
    }

    return { externalPostId: published.id, permalinkUrl: permalink };
  }

  // 4. TikTok Content Posting API v2 (FILE_UPLOAD for Video, PULL_FROM_URL for Photo)
  if (account.platform === 'tiktok') {
    if (post.media_type === 'video') {
      const endpoint =
        post.tiktok_mode === 'direct'
          ? 'https://open.tiktokapis.com/v2/post/publish/video/init/'
          : 'https://open.tiktokapis.com/v2/post/publish/inbox/video/init/';

      const payload: Record<string, unknown> = {
        source_info: {
          source: 'FILE_UPLOAD',
          video_size: fileBuffer.byteLength,
          chunk_size: fileBuffer.byteLength,
          total_chunk_count: 1,
        },
      };

      if (post.tiktok_mode === 'direct') {
        payload.post_info = {
          title: (caption || post.title).slice(0, 2200),
          privacy_level: 'SELF_ONLY',
          disable_duet: false,
          disable_comment: false,
          disable_stitch: false,
        };
      }

      const initRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify(payload),
      });

      const initData = await parseJsonOrThrow<{
        data?: { publish_id?: string; upload_url?: string };
        error?: { code?: string; message?: string };
      }>(initRes, 'TikTok Video Init');

      if (initData.error?.code && initData.error.code !== 'ok') {
        throw new Error(initData.error.message || `TikTok error: ${initData.error.code}`);
      }

      const publishId = initData.data?.publish_id;
      const uploadUrl = initData.data?.upload_url;
      if (!publishId || !uploadUrl) {
        throw new Error('TikTok did not return a publish ID and upload URL.');
      }

      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': post.media_mime,
          'Content-Length': String(fileBuffer.byteLength),
          'Content-Range': `bytes 0-${fileBuffer.byteLength - 1}/${fileBuffer.byteLength}`,
        },
        body: fileBuffer,
      });

      if (!putRes.ok) {
        throw new Error(`TikTok binary upload failed with HTTP ${putRes.status}`);
      }

      return { externalPostId: publishId, permalinkUrl: null };
    } else {
      // TikTok Photo Post (requires JPEG or WebP hosted at public HTTPS URL)
      if (post.media_mime === 'image/png') {
        throw new Error('TikTok Photo API only accepts JPEG or WebP images (PNG is not supported by TikTok).');
      }
      const res = await fetch('https://open.tiktokapis.com/v2/post/publish/content/init/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify({
          media_type: 'PHOTO',
          post_mode: post.tiktok_mode === 'direct' ? 'DIRECT_POST' : 'MEDIA_UPLOAD',
          post_info: {
            title: post.title.slice(0, 90),
            description: (caption || post.title).slice(0, 2200),
            privacy_level: 'SELF_ONLY',
          },
          source_info: {
            source: 'PULL_FROM_URL',
            photo_cover_index: 0,
            photo_images: [publicMediaUrl],
          },
        }),
      });
      const data = await parseJsonOrThrow<{
        data?: { publish_id?: string };
        error?: { code?: string; message?: string };
      }>(res, 'TikTok Photo Publish');
      if (data.error?.code && data.error.code !== 'ok') {
        throw new Error(data.error.message || `TikTok error: ${data.error.code}`);
      }
      if (!data.data?.publish_id) throw new Error('TikTok did not return a publish ID.');
      return { externalPostId: data.data.publish_id, permalinkUrl: null };
    }
  }

  throw new Error(`Unsupported platform: ${account.platform}`);
}

// --- Live Engagement & Comments Sync ---

export async function syncTargetEngagement(
  account: ConnectedAccountRow,
  target: PostTargetRow,
): Promise<{
  views: number;
  likes: number;
  comments: number;
  shares: number;
  permalinkUrl?: string | null;
}> {
  if (!target.external_post_id) {
    throw new Error('Target does not have a published external post ID.');
  }
  const accessToken = await ensureValidAccessToken(account);

  // 1. YouTube
  if (target.platform === 'youtube') {
    const statsRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${encodeURIComponent(target.external_post_id)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    const statsData = await parseJsonOrThrow<{
      items?: Array<{
        statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
      }>;
    }>(statsRes, 'YouTube Video Stats');
    const st = statsData.items?.[0]?.statistics;

    try {
      const commentsRes = await fetch(
        `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${encodeURIComponent(target.external_post_id)}&maxResults=50&order=time`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      if (commentsRes.ok) {
        const cData = (await commentsRes.json()) as {
          items?: Array<{
            id: string;
            snippet?: {
              topLevelComment?: {
                id: string;
                snippet?: {
                  authorDisplayName?: string;
                  textOriginal?: string;
                  textDisplay?: string;
                  likeCount?: number;
                  publishedAt?: string;
                };
              };
            };
          }>;
        };
        for (const item of cData.items || []) {
          const top = item.snippet?.topLevelComment;
          if (!top?.id || !top.snippet) continue;
          upsertPostComment({
            post_id: target.post_id,
            target_id: target.id,
            platform: 'youtube',
            external_comment_id: top.id,
            author_name: top.snippet.authorDisplayName || 'YouTube Viewer',
            body: top.snippet.textOriginal || top.snippet.textDisplay || '',
            like_count: top.snippet.likeCount || 0,
            direction: 'inbound',
            created_at: top.snippet.publishedAt,
          });
        }
      }
    } catch {
      // Comments may be disabled on the video
    }

    return {
      views: Number(st?.viewCount || 0),
      likes: Number(st?.likeCount || 0),
      comments: Number(st?.commentCount || 0),
      shares: 0,
      permalinkUrl: `https://www.youtube.com/watch?v=${target.external_post_id}`,
    };
  }

  // 2. Instagram
  if (target.platform === 'instagram') {
    const mediaUrl = new URL(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(target.external_post_id)}`,
    );
    mediaUrl.searchParams.set('fields', 'like_count,comments_count,permalink');
    mediaUrl.searchParams.set('access_token', accessToken);

    const mediaRes = await fetch(mediaUrl);
    const mediaData = await parseJsonOrThrow<{
      like_count?: number;
      comments_count?: number;
      permalink?: string;
    }>(mediaRes, 'Instagram Media Metrics');

    let views = target.views_count;
    try {
      const insightsUrl = new URL(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(target.external_post_id)}/insights`,
      );
      insightsUrl.searchParams.set('metric', 'views,reach');
      insightsUrl.searchParams.set('access_token', accessToken);
      const insRes = await fetch(insightsUrl);
      if (insRes.ok) {
        const insData = (await insRes.json()) as {
          data?: Array<{ name: string; values?: Array<{ value: number }> }>;
        };
        const viewMetric =
          insData.data?.find((m) => m.name === 'views') ||
          insData.data?.find((m) => m.name === 'reach');
        if (viewMetric?.values?.[0]?.value !== undefined) {
          views = Number(viewMetric.values[0].value);
        }
      }
    } catch {
      // Insights may not be ready immediately after publishing
    }

    try {
      const cUrl = new URL(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(target.external_post_id)}/comments`,
      );
      cUrl.searchParams.set('fields', 'id,text,username,timestamp,like_count');
      cUrl.searchParams.set('limit', '50');
      cUrl.searchParams.set('access_token', accessToken);
      const cRes = await fetch(cUrl);
      if (cRes.ok) {
        const cData = (await cRes.json()) as {
          data?: Array<{
            id: string;
            text?: string;
            username?: string;
            timestamp?: string;
            like_count?: number;
          }>;
        };
        for (const c of cData.data || []) {
          upsertPostComment({
            post_id: target.post_id,
            target_id: target.id,
            platform: 'instagram',
            external_comment_id: c.id,
            author_name: c.username ? `@${c.username}` : 'Instagram User',
            body: c.text || '',
            like_count: c.like_count || 0,
            direction: 'inbound',
            created_at: c.timestamp,
          });
        }
      }
    } catch {
      // ignore comment fetch error
    }

    return {
      views,
      likes: Number(mediaData.like_count || 0),
      comments: Number(mediaData.comments_count || 0),
      shares: 0,
      permalinkUrl: mediaData.permalink || target.permalink_url,
    };
  }

  // 3. Facebook Page
  if (target.platform === 'facebook') {
    const fbUrl = new URL(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(target.external_post_id)}`,
    );
    fbUrl.searchParams.set(
      'fields',
      'likes.summary(true),comments.summary(true),shares,permalink_url,views',
    );
    fbUrl.searchParams.set('access_token', accessToken);
    const fbRes = await fetch(fbUrl);
    const fbData = await parseJsonOrThrow<{
      likes?: { summary?: { total_count?: number } };
      comments?: { summary?: { total_count?: number } };
      shares?: { count?: number };
      views?: number;
      permalink_url?: string;
    }>(fbRes, 'Facebook Post Metrics');

    try {
      const cUrl = new URL(
        `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(target.external_post_id)}/comments`,
      );
      cUrl.searchParams.set('fields', 'id,message,from,created_time,like_count');
      cUrl.searchParams.set('limit', '50');
      cUrl.searchParams.set('access_token', accessToken);
      const cRes = await fetch(cUrl);
      if (cRes.ok) {
        const cData = (await cRes.json()) as {
          data?: Array<{
            id: string;
            message?: string;
            from?: { name?: string };
            created_time?: string;
            like_count?: number;
          }>;
        };
        for (const c of cData.data || []) {
          upsertPostComment({
            post_id: target.post_id,
            target_id: target.id,
            platform: 'facebook',
            external_comment_id: c.id,
            author_name: c.from?.name || 'Facebook User',
            body: c.message || '',
            like_count: c.like_count || 0,
            direction: 'inbound',
            created_at: c.created_time,
          });
        }
      }
    } catch {
      // ignore comment fetch error
    }

    return {
      views: Number(fbData.views || target.views_count || 0),
      likes: Number(fbData.likes?.summary?.total_count || 0),
      comments: Number(fbData.comments?.summary?.total_count || 0),
      shares: Number(fbData.shares?.count || 0),
      permalinkUrl: fbData.permalink_url || target.permalink_url,
    };
  }

  // 4. TikTok Display API (video.query / video.list)
  if (target.platform === 'tiktok') {
    const res = await fetch(
      'https://open.tiktokapis.com/v2/video/query/?fields=id,title,view_count,like_count,comment_count,share_count,share_url',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: { video_ids: [target.external_post_id] },
        }),
      },
    );
    const data = await parseJsonOrThrow<{
      data?: {
        videos?: Array<{
          id: string;
          view_count?: number;
          like_count?: number;
          comment_count?: number;
          share_count?: number;
          share_url?: string;
        }>;
      };
    }>(res, 'TikTok Video Stats');
    const vid = data.data?.videos?.[0];
    return {
      views: Number(vid?.view_count ?? target.views_count),
      likes: Number(vid?.like_count ?? target.likes_count),
      comments: Number(vid?.comment_count ?? target.comments_count),
      shares: Number(vid?.share_count ?? target.shares_count),
      permalinkUrl: vid?.share_url || target.permalink_url,
    };
  }

  return { views: 0, likes: 0, comments: 0, shares: 0 };
}

// --- Reply to Platform Comments ---

export async function replyToPlatformComment(params: {
  account: ConnectedAccountRow;
  platform: PlatformId;
  externalCommentId: string;
  body: string;
}): Promise<string> {
  const accessToken = await ensureValidAccessToken(params.account);

  if (params.platform === 'youtube') {
    const res = await fetch('https://www.googleapis.com/youtube/v3/comments?part=snippet', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        snippet: {
          parentId: params.externalCommentId,
          textOriginal: params.body.trim(),
        },
      }),
    });
    const data = await parseJsonOrThrow<{ id?: string }>(res, 'YouTube Comment Reply');
    return data.id || crypto.randomUUID();
  }

  if (params.platform === 'instagram') {
    const res = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(params.externalCommentId)}/replies`,
      {
        method: 'POST',
        body: new URLSearchParams({
          message: params.body.trim(),
          access_token: accessToken,
        }),
      },
    );
    const data = await parseJsonOrThrow<{ id?: string }>(res, 'Instagram Comment Reply');
    return data.id || crypto.randomUUID();
  }

  if (params.platform === 'facebook') {
    const res = await fetch(
      `https://graph.facebook.com/${META_GRAPH_VERSION}/${encodeURIComponent(params.externalCommentId)}/comments`,
      {
        method: 'POST',
        body: new URLSearchParams({
          message: params.body.trim(),
          access_token: accessToken,
        }),
      },
    );
    const data = await parseJsonOrThrow<{ id?: string }>(res, 'Facebook Comment Reply');
    return data.id || crypto.randomUUID();
  }

  throw new Error('Direct comment replies are not supported by the public TikTok API.');
}
