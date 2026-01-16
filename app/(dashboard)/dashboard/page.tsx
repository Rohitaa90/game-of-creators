import { createClient } from '@/lib/supabase/server';
import { Eye, Heart, MessageCircle, Share2 } from 'lucide-react';

async function getDashboardStats(userId: string) {
  const supabase = await createClient();

  const { data: submissions } = await supabase
    .from('submissions')
    .select(`
      id,
      metrics (
        views,
        likes,
        comments,
        shares
      )
    `)
    .eq('user_id', userId);

  const stats = {
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    totalSubmissions: submissions?.length || 0,
  };

  submissions?.forEach((submission: any) => {
    const latestMetric = submission.metrics?.[0];
    if (latestMetric) {
      stats.totalViews += latestMetric.views || 0;
      stats.totalLikes += latestMetric.likes || 0;
      stats.totalComments += latestMetric.comments || 0;
      stats.totalShares += latestMetric.shares || 0;
    }
  });

  return stats;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const stats = await getDashboardStats(user.id);

  const cards = [
    { label: 'Total Views', value: stats.totalViews.toLocaleString(), icon: Eye, color: 'text-blue-500' },
    { label: 'Total Likes', value: stats.totalLikes.toLocaleString(), icon: Heart, color: 'text-red-500' },
    { label: 'Total Comments', value: stats.totalComments.toLocaleString(), icon: MessageCircle, color: 'text-green-500' },
    { label: 'Total Shares', value: stats.totalShares.toLocaleString(), icon: Share2, color: 'text-purple-500' },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-muted-foreground text-sm font-medium">{card.label}</span>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="text-3xl font-bold">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Overview</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Total Submissions</span>
            <span className="font-semibold">{stats.totalSubmissions}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Average Views per Post</span>
            <span className="font-semibold">
              {stats.totalSubmissions > 0
                ? Math.round(stats.totalViews / stats.totalSubmissions).toLocaleString()
                : 0}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Engagement Rate</span>
            <span className="font-semibold">
              {stats.totalViews > 0
                ? ((stats.totalLikes + stats.totalComments) / stats.totalViews * 100).toFixed(2)
                : 0}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
