export type Platform = 'tiktok' | 'linkedin';

export interface CreatorAccount {
  id: string;
  user_id: string;
  platform: Platform;
  platform_user_id: string;
  platform_username: string;
  connected_at: string;
  created_at: string;
}

export interface Submission {
  id: string;
  user_id: string;
  creator_account_id: string;
  platform: Platform;
  post_url: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface Metric {
  id: string;
  submission_id: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  fetched_at: string;
  created_at: string;
}

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  platform: Platform;
  platform_username: string;
  post_url: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  fetched_at: string;
}
