import { createClient } from '@/lib/supabase/server';
import { Trophy, Eye, Heart, MessageCircle } from 'lucide-react';
import { LeaderboardEntry } from '@/types/database';

async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const supabase = await createClient();

  const { data } = await supabase
    .from('submissions')
    .select(`
      id,
      user_id,
      platform,
      post_url,
      creator_accounts!inner (
        platform_username
      ),
      metrics (
        views,
        likes,
        comments,
        shares,
        fetched_at
      )
    `)
    .order('created_at', { ascending: false });

  const leaderboard: LeaderboardEntry[] = [];

  data?.forEach((submission: any) => {
    const latestMetric = submission.metrics?.[0];
    if (latestMetric) {
      leaderboard.push({
        id: submission.id,
        user_id: submission.user_id,
        platform: submission.platform,
        platform_username: submission.creator_accounts.platform_username,
        post_url: submission.post_url,
        views: latestMetric.views,
        likes: latestMetric.likes,
        comments: latestMetric.comments,
        shares: latestMetric.shares,
        fetched_at: latestMetric.fetched_at,
      });
    }
  });

  return leaderboard.sort((a, b) => b.views - a.views);
}

export default async function LeaderboardPage() {
  const leaderboard = await getLeaderboard();

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-8">
        <Trophy className="w-8 h-8 text-yellow-500" />
        <h1 className="text-3xl font-bold">Leaderboard</h1>
      </div>

      {leaderboard.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <p className="text-muted-foreground">No submissions yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.id}
              className={`bg-card border rounded-lg p-6 ${
                index === 0 ? 'border-yellow-500 shadow-lg shadow-yellow-500/20' :
                index === 1 ? 'border-gray-400' :
                index === 2 ? 'border-orange-600' :
                'border-border'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                  index === 0 ? 'bg-yellow-500 text-black' :
                  index === 1 ? 'bg-gray-400 text-black' :
                  index === 2 ? 'bg-orange-600 text-white' :
                  'bg-secondary text-muted-foreground'
                }`}>
                  {index + 1}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold">@{entry.platform_username}</span>
                    <span className="px-2 py-0.5 text-xs bg-secondary rounded-full capitalize">
                      {entry.platform}
                    </span>
                  </div>

                  <a
                    href={entry.post_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline mb-3 block truncate"
                  >
                    {entry.post_url}
                  </a>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Views</p>
                        <p className="font-semibold">{entry.views.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Likes</p>
                        <p className="font-semibold">{entry.likes.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-green-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Comments</p>
                        <p className="font-semibold">{entry.comments.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-purple-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Shares</p>
                        <p className="font-semibold">{entry.shares.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
