export type CommentProof = {
  id: string;
  subreddit: string;
  createdAt: string;
  permalink: string;
};

export type InitResponse = {
  type: 'init';
  authenticated: boolean;
  username: string | null;
};

export type VerifyResponse = {
  type: 'verification';
  eligible: boolean;
  checked: number;
  proof: CommentProof | null;
};