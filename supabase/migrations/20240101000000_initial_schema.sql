-- Create creator_accounts table
CREATE TABLE creator_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'linkedin')),
  platform_user_id TEXT NOT NULL,
  platform_username TEXT NOT NULL,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, platform)
);

-- Create submissions table
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  creator_account_id UUID NOT NULL REFERENCES creator_accounts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'linkedin')),
  post_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create metrics table
CREATE TABLE metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  views INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  shares INTEGER NOT NULL DEFAULT 0,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_creator_accounts_user_id ON creator_accounts(user_id);
CREATE INDEX idx_submissions_user_id ON submissions(user_id);
CREATE INDEX idx_submissions_creator_account_id ON submissions(creator_account_id);
CREATE INDEX idx_metrics_submission_id ON metrics(submission_id);
CREATE INDEX idx_metrics_fetched_at ON metrics(fetched_at DESC);

-- Enable Row Level Security
ALTER TABLE creator_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for creator_accounts
CREATE POLICY "Users can view their own creator accounts"
  ON creator_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own creator accounts"
  ON creator_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own creator accounts"
  ON creator_accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own creator accounts"
  ON creator_accounts FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for submissions
CREATE POLICY "Users can view their own submissions"
  ON submissions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own submissions"
  ON submissions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own submissions"
  ON submissions FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for metrics (read-only for users)
CREATE POLICY "Users can view metrics for their submissions"
  ON metrics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM submissions
      WHERE submissions.id = metrics.submission_id
      AND submissions.user_id = auth.uid()
    )
  );

CREATE POLICY "Service can insert metrics"
  ON metrics FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service can update metrics"
  ON metrics FOR UPDATE
  USING (true);
