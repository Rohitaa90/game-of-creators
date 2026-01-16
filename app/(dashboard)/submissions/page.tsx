'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { RefreshCw, ExternalLink } from 'lucide-react';

interface SubmissionWithMetrics {
  id: string;
  post_url: string;
  platform: string;
  status: string;
  created_at: string;
  metrics: Array<{
    views: number;
    likes: number;
    comments: number;
    shares: number;
    fetched_at: string;
  }>;
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionWithMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('submissions')
      .select(`
        id,
        post_url,
        platform,
        status,
        created_at,
        metrics (
          views,
          likes,
          comments,
          shares,
          fetched_at
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setSubmissions(data || []);
    setLoading(false);
  };

  const handleRefresh = async (submissionId: string) => {
    setRefreshing(submissionId);

    try {
      const response = await fetch('/api/metrics/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId }),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh metrics');
      }

      await loadSubmissions();
    } catch (err) {
      alert('Error refreshing metrics');
    } finally {
      setRefreshing(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">My Submissions</h1>

      {submissions.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <p className="text-muted-foreground mb-4">No submissions yet</p>
          <a
            href="/submit"
            className="inline-block py-2 px-4 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
          >
            Submit Your First Post
          </a>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Platform</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Post URL</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Views</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Likes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Comments</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {submissions.map((submission) => {
                  const latestMetric = submission.metrics?.[0];
                  return (
                    <tr key={submission.id} className="hover:bg-secondary/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="capitalize font-medium">{submission.platform}</span>
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={submission.post_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline flex items-center gap-1 max-w-xs truncate"
                        >
                          {submission.post_url}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {latestMetric?.views.toLocaleString() || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {latestMetric?.likes.toLocaleString() || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {latestMetric?.comments.toLocaleString() || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          submission.status === 'approved' ? 'bg-green-500/20 text-green-500' :
                          submission.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                          'bg-yellow-500/20 text-yellow-500'
                        }`}>
                          {submission.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleRefresh(submission.id)}
                          disabled={refreshing === submission.id}
                          className="p-2 hover:bg-secondary rounded-md transition-colors disabled:opacity-50"
                          title="Refresh Metrics"
                        >
                          <RefreshCw className={`w-4 h-4 ${refreshing === submission.id ? 'animate-spin' : ''}`} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
