import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type PlatformId = 'youtube' | 'instagram' | 'facebook' | 'tiktok';

export interface ConnectedAccountRow {
  id: string;
  platform: PlatformId;
  external_account_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string | null;
  metadata_json: string | null;
  connected_at: string;
  updated_at: string;
}

export interface PublicAccount {
  id: string;
  platform: PlatformId;
  external_account_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  token_expires_at: string | null;
  connected_at: string;
  updated_at: string;
}

export interface PostRow {
  id: string;
  title: string;
  caption: string;
  media_type: 'image' | 'video';
  media_filename: string;
  media_mime: string;
  media_size: number;
  youtube_privacy: 'public' | 'unlisted' | 'private';
  tiktok_mode: 'inbox' | 'direct';
  status: 'draft' | 'published' | 'partial' | 'failed';
  created_at: string;
  published_at: string | null;
}

export interface PostTargetRow {
  id: string;
  post_id: string;
  platform: PlatformId;
  account_id: string | null;
  account_name: string;
  custom_caption: string;
  external_post_id: string | null;
  permalink_url: string | null;
  status: 'pending' | 'published' | 'failed';
  error_message: string | null;
  views_count: number;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  published_at: string | null;
  last_synced_at: string | null;
}

export interface PostCommentRow {
  id: string;
  post_id: string;
  target_id: string;
  platform: PlatformId;
  external_comment_id: string;
  author_name: string;
  body: string;
  like_count: number;
  direction: 'inbound' | 'outbound';
  created_at: string;
}

export interface PostWithTargets extends PostRow {
  targets: PostTargetRow[];
  total_views: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const dbPath = path.join(DATA_DIR, 'socialdesk.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS connected_accounts (
    id TEXT PRIMARY KEY,
    platform TEXT NOT NULL CHECK(platform IN ('youtube', 'instagram', 'facebook', 'tiktok')),
    external_account_id TEXT NOT NULL,
    handle TEXT NOT NULL,
    display_name TEXT NOT NULL,
    avatar_url TEXT,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_expires_at TEXT,
    metadata_json TEXT,
    connected_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(platform, external_account_id)
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    media_type TEXT NOT NULL CHECK(media_type IN ('image', 'video')),
    media_filename TEXT NOT NULL,
    media_mime TEXT NOT NULL,
    media_size INTEGER NOT NULL,
    youtube_privacy TEXT NOT NULL DEFAULT 'public' CHECK(youtube_privacy IN ('public', 'unlisted', 'private')),
    tiktok_mode TEXT NOT NULL DEFAULT 'inbox' CHECK(tiktok_mode IN ('inbox', 'direct')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'partial', 'failed')),
    created_at TEXT NOT NULL,
    published_at TEXT
  );

  CREATE TABLE IF NOT EXISTS post_targets (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK(platform IN ('youtube', 'instagram', 'facebook', 'tiktok')),
    account_id TEXT REFERENCES connected_accounts(id) ON DELETE SET NULL,
    account_name TEXT NOT NULL,
    custom_caption TEXT NOT NULL DEFAULT '',
    external_post_id TEXT,
    permalink_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'published', 'failed')),
    error_message TEXT,
    views_count INTEGER NOT NULL DEFAULT 0,
    likes_count INTEGER NOT NULL DEFAULT 0,
    comments_count INTEGER NOT NULL DEFAULT 0,
    shares_count INTEGER NOT NULL DEFAULT 0,
    published_at TEXT,
    last_synced_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_post_targets_post_id ON post_targets(post_id);

  CREATE TABLE IF NOT EXISTS post_comments (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    target_id TEXT NOT NULL REFERENCES post_targets(id) ON DELETE CASCADE,
    platform TEXT NOT NULL CHECK(platform IN ('youtube', 'instagram', 'facebook', 'tiktok')),
    external_comment_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    body TEXT NOT NULL,
    like_count INTEGER NOT NULL DEFAULT 0,
    direction TEXT NOT NULL DEFAULT 'inbound' CHECK(direction IN ('inbound', 'outbound')),
    created_at TEXT NOT NULL,
    UNIQUE(platform, external_comment_id)
  );

  CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON post_comments(post_id);
`);

function toPublicAccount(row: ConnectedAccountRow): PublicAccount {
  return {
    id: row.id,
    platform: row.platform,
    external_account_id: row.external_account_id,
    handle: row.handle,
    display_name: row.display_name,
    avatar_url: row.avatar_url,
    token_expires_at: row.token_expires_at,
    connected_at: row.connected_at,
    updated_at: row.updated_at,
  };
}

// Accounts
const stmtListAccounts = db.prepare(`SELECT * FROM connected_accounts ORDER BY platform ASC, connected_at DESC`);
const stmtGetAccountById = db.prepare(`SELECT * FROM connected_accounts WHERE id = ?`);
const stmtGetAccountByPlatform = db.prepare(`SELECT * FROM connected_accounts WHERE platform = ? ORDER BY updated_at DESC LIMIT 1`);
const stmtUpsertAccount = db.prepare(`
  INSERT INTO connected_accounts (
    id, platform, external_account_id, handle, display_name, avatar_url,
    access_token, refresh_token, token_expires_at, metadata_json, connected_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(platform, external_account_id) DO UPDATE SET
    handle = excluded.handle,
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    access_token = excluded.access_token,
    refresh_token = COALESCE(excluded.refresh_token, connected_accounts.refresh_token),
    token_expires_at = excluded.token_expires_at,
    metadata_json = excluded.metadata_json,
    updated_at = excluded.updated_at
`);
const stmtUpdateAccountToken = db.prepare(`
  UPDATE connected_accounts
  SET access_token = ?, refresh_token = COALESCE(?, refresh_token), token_expires_at = ?, updated_at = ?
  WHERE id = ?
`);
const stmtDeleteAccount = db.prepare(`DELETE FROM connected_accounts WHERE id = ?`);

export function listPublicAccounts(): PublicAccount[] {
  return (stmtListAccounts.all() as ConnectedAccountRow[]).map(toPublicAccount);
}

export function getAccountById(id: string): ConnectedAccountRow | undefined {
  return stmtGetAccountById.get(id) as ConnectedAccountRow | undefined;
}

export function getAccountByPlatform(platform: PlatformId): ConnectedAccountRow | undefined {
  return stmtGetAccountByPlatform.get(platform) as ConnectedAccountRow | undefined;
}

export function upsertConnectedAccount(input: {
  platform: PlatformId;
  external_account_id: string;
  handle: string;
  display_name: string;
  avatar_url?: string | null;
  access_token: string;
  refresh_token?: string | null;
  token_expires_at?: string | null;
  metadata?: Record<string, unknown>;
}): PublicAccount {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  stmtUpsertAccount.run(
    id,
    input.platform,
    input.external_account_id,
    input.handle,
    input.display_name,
    input.avatar_url ?? null,
    input.access_token,
    input.refresh_token ?? null,
    input.token_expires_at ?? null,
    input.metadata ? JSON.stringify(input.metadata) : null,
    now,
    now,
  );
  const saved = db
    .prepare(`SELECT * FROM connected_accounts WHERE platform = ? AND external_account_id = ?`)
    .get(input.platform, input.external_account_id) as ConnectedAccountRow;
  return toPublicAccount(saved);
}

export function updateAccountTokens(
  accountId: string,
  accessToken: string,
  refreshToken: string | null,
  tokenExpiresAt: string | null,
): void {
  stmtUpdateAccountToken.run(accessToken, refreshToken, tokenExpiresAt, new Date().toISOString(), accountId);
}

export function deleteConnectedAccount(id: string): boolean {
  return stmtDeleteAccount.run(id).changes > 0;
}

// Posts & Targets
const stmtListPosts = db.prepare(`SELECT * FROM posts ORDER BY COALESCE(published_at, created_at) DESC`);
const stmtGetPost = db.prepare(`SELECT * FROM posts WHERE id = ?`);
const stmtListTargetsForPost = db.prepare(`SELECT * FROM post_targets WHERE post_id = ? ORDER BY platform ASC`);
const stmtGetTargetById = db.prepare(`SELECT * FROM post_targets WHERE id = ?`);

const stmtInsertPost = db.prepare(`
  INSERT INTO posts (
    id, title, caption, media_type, media_filename, media_mime, media_size,
    youtube_privacy, tiktok_mode, status, created_at, published_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const stmtUpdatePostStatus = db.prepare(`
  UPDATE posts SET status = ?, published_at = COALESCE(?, published_at) WHERE id = ?
`);

const stmtDeletePost = db.prepare(`DELETE FROM posts WHERE id = ?`);

const stmtInsertTarget = db.prepare(`
  INSERT INTO post_targets (
    id, post_id, platform, account_id, account_name, custom_caption,
    external_post_id, permalink_url, status, error_message, published_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const stmtUpdateTargetPublish = db.prepare(`
  UPDATE post_targets
  SET external_post_id = ?, permalink_url = ?, status = ?, error_message = ?, published_at = ?
  WHERE id = ?
`);

const stmtUpdateTargetMetrics = db.prepare(`
  UPDATE post_targets
  SET
    views_count = ?,
    likes_count = ?,
    comments_count = ?,
    shares_count = ?,
    permalink_url = COALESCE(?, permalink_url),
    last_synced_at = ?
  WHERE id = ?
`);

function attachTargets(post: PostRow): PostWithTargets {
  const targets = stmtListTargetsForPost.all(post.id) as PostTargetRow[];
  let total_views = 0;
  let total_likes = 0;
  let total_comments = 0;
  let total_shares = 0;
  for (const t of targets) {
    total_views += t.views_count || 0;
    total_likes += t.likes_count || 0;
    total_comments += t.comments_count || 0;
    total_shares += t.shares_count || 0;
  }
  return { ...post, targets, total_views, total_likes, total_comments, total_shares };
}

export function listPostsWithTargets(): PostWithTargets[] {
  const rows = stmtListPosts.all() as PostRow[];
  return rows.map(attachTargets);
}

export function getPostWithTargets(id: string): PostWithTargets | undefined {
  const row = stmtGetPost.get(id) as PostRow | undefined;
  return row ? attachTargets(row) : undefined;
}

export function getTargetById(id: string): PostTargetRow | undefined {
  return stmtGetTargetById.get(id) as PostTargetRow | undefined;
}

export function createPostRecord(input: {
  title: string;
  caption: string;
  media_type: 'image' | 'video';
  media_filename: string;
  media_mime: string;
  media_size: number;
  youtube_privacy: 'public' | 'unlisted' | 'private';
  tiktok_mode: 'inbox' | 'direct';
  status: 'draft' | 'published' | 'partial' | 'failed';
}): PostRow {
  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();
  const cleanTitle = input.title.trim().slice(0, 120) || 'Untitled Post';
  const cleanCaption = input.caption.slice(0, 2200);
  stmtInsertPost.run(
    id,
    cleanTitle,
    cleanCaption,
    input.media_type,
    input.media_filename,
    input.media_mime,
    input.media_size,
    input.youtube_privacy,
    input.tiktok_mode,
    input.status,
    created_at,
    null,
  );
  return {
    id,
    ...input,
    title: cleanTitle,
    caption: cleanCaption,
    created_at,
    published_at: null,
  };
}

export function createTargetRecord(input: {
  post_id: string;
  platform: PlatformId;
  account_id: string | null;
  account_name: string;
  custom_caption: string;
}): PostTargetRow {
  const id = crypto.randomUUID();
  stmtInsertTarget.run(
    id,
    input.post_id,
    input.platform,
    input.account_id,
    input.account_name,
    input.custom_caption.slice(0, 2200),
    null,
    null,
    'pending',
    null,
    null,
  );
  return stmtGetTargetById.get(id) as PostTargetRow;
}

export function updateTargetPublishResult(
  targetId: string,
  result: {
    status: 'published' | 'failed';
    externalPostId?: string | null;
    permalinkUrl?: string | null;
    errorMessage?: string | null;
  },
): void {
  stmtUpdateTargetPublish.run(
    result.externalPostId ?? null,
    result.permalinkUrl ?? null,
    result.status,
    result.errorMessage ?? null,
    result.status === 'published' ? new Date().toISOString() : null,
    targetId,
  );
}

export function recomputePostStatus(postId: string): 'draft' | 'published' | 'partial' | 'failed' {
  const targets = stmtListTargetsForPost.all(postId) as PostTargetRow[];
  if (targets.length === 0) {
    stmtUpdatePostStatus.run('draft', null, postId);
    return 'draft';
  }
  const pubCount = targets.filter((t) => t.status === 'published').length;
  const failCount = targets.filter((t) => t.status === 'failed').length;
  const next: 'draft' | 'published' | 'partial' | 'failed' =
    pubCount === targets.length
      ? 'published'
      : pubCount > 0
        ? 'partial'
        : failCount === targets.length
          ? 'failed'
          : 'draft';
  stmtUpdatePostStatus.run(next, pubCount > 0 ? new Date().toISOString() : null, postId);
  return next;
}

export function updateTargetMetrics(
  targetId: string,
  metrics: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
    permalinkUrl?: string | null;
  },
): void {
  stmtUpdateTargetMetrics.run(
    metrics.views,
    metrics.likes,
    metrics.comments,
    metrics.shares,
    metrics.permalinkUrl ?? null,
    new Date().toISOString(),
    targetId,
  );
}

export function deletePostRecord(postId: string): PostRow | null {
  const existing = stmtGetPost.get(postId) as PostRow | undefined;
  if (!existing) return null;
  stmtDeletePost.run(postId);
  return existing;
}

// Comments
const stmtListCommentsForPost = db.prepare(`
  SELECT * FROM post_comments WHERE post_id = ? ORDER BY created_at DESC
`);

const stmtUpsertComment = db.prepare(`
  INSERT INTO post_comments (
    id, post_id, target_id, platform, external_comment_id, author_name, body, like_count, direction, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(platform, external_comment_id) DO UPDATE SET
    author_name = excluded.author_name,
    body = excluded.body,
    like_count = excluded.like_count
`);

export function listCommentsForPost(postId: string): PostCommentRow[] {
  return stmtListCommentsForPost.all(postId) as PostCommentRow[];
}

export function upsertPostComment(input: {
  post_id: string;
  target_id: string;
  platform: PlatformId;
  external_comment_id: string;
  author_name: string;
  body: string;
  like_count?: number;
  direction?: 'inbound' | 'outbound';
  created_at?: string;
}): void {
  stmtUpsertComment.run(
    crypto.randomUUID(),
    input.post_id,
    input.target_id,
    input.platform,
    input.external_comment_id,
    input.author_name.slice(0, 120) || 'User',
    input.body.slice(0, 2000),
    input.like_count ?? 0,
    input.direction ?? 'inbound',
    input.created_at ?? new Date().toISOString(),
  );
}

// Overview Aggregation
export function getOverviewSummary() {
  const posts = listPostsWithTargets();
  const accounts = listPublicAccounts();

  let publishedPosts = 0;
  let draftPosts = 0;
  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let totalShares = 0;

  for (const p of posts) {
    if (p.status === 'draft') draftPosts += 1;
    else publishedPosts += 1;
    totalViews += p.total_views;
    totalLikes += p.total_likes;
    totalComments += p.total_comments;
    totalShares += p.total_shares;
  }

  const recentComments = db
    .prepare(`
      SELECT c.*, p.title AS post_title
      FROM post_comments c
      JOIN posts p ON p.id = c.post_id
      ORDER BY c.created_at DESC
      LIMIT 15
    `)
    .all() as Array<PostCommentRow & { post_title: string }>;

  return {
    counts: {
      published_posts: publishedPosts,
      draft_posts: draftPosts,
      connected_accounts: accounts.length,
      total_views: totalViews,
      total_likes: totalLikes,
      total_comments: totalComments,
      total_shares: totalShares,
    },
    accounts,
    recentPosts: posts.slice(0, 8),
    recentComments,
  };
}
