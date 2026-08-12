import { Hono } from 'hono';
import { reddit } from '@devvit/web/server';
import type { InitResponse, VerifyResponse } from '../../shared/api';

type ErrorResponse = { status: 'error'; message: string };

export const api = new Hono();

api.get('/init', async (c) => {
  const username = await reddit.getCurrentUsername();
  return c.json<InitResponse>({
    type: 'init',
    authenticated: Boolean(username),
    username: username ?? null,
  });
});

api.post('/verify', async (c) => {
  const username = await reddit.getCurrentUsername();
  if (!username) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Reddit login required' },
      401
    );
  }

  try {
    const comments = await reddit
      .getCommentsByUser({
        username,
        sort: 'new',
        timeframe: 'all',
        pageSize: 100,
        limit: 1000,
      })
      .all();
    const match = comments.find(
      (comment) => comment.subredditName.toLowerCase() === 'wallstreetbets'
    );

    return c.json<VerifyResponse>({
      type: 'verification',
      eligible: Boolean(match),
      checked: comments.length,
      proof: match
        ? {
            id: match.id,
            subreddit: match.subredditName,
            createdAt: match.createdAt.toISOString(),
            permalink: match.permalink,
          }
        : null,
    });
  } catch (error) {
    console.error('GMEB Reddit verification failed', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not verify Reddit comments' },
      502
    );
  }
});