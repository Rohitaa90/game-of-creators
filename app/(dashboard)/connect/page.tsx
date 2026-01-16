'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, Link2 } from 'lucide-react';
import { CreatorAccount } from '@/types/database';

export default function ConnectPage() {
  const [accounts, setAccounts] = useState<CreatorAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('creator_accounts')
      .select('*')
      .eq('user_id', user.id);

    setAccounts(data || []);
    setLoading(false);
  };

  const handleConnect = async (platform: 'tiktok' | 'linkedin') => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Check if already connected
    const existing = accounts.find(acc => acc.platform === platform);
    if (existing) {
      alert(`${platform} is already connected!`);
      return;
    }

    // Mock OAuth for both platforms
    const mockUsername = `${platform}_user_${Math.random().toString(36).substring(7)}`;
    const mockUserId = `${platform}_${Date.now()}`;

    const { error } = await supabase
      .from('creator_accounts')
      .insert({
        user_id: user.id,
        platform,
        platform_user_id: mockUserId,
        platform_username: mockUsername,
      });

    if (error) {
      alert('Error connecting account: ' + error.message);
    } else {
      alert(`Successfully connected ${platform}!`);
      loadAccounts();
    }
  };

  const platforms = [
    {
      name: 'TikTok',
      platform: 'tiktok' as const,
      description: 'Connect your TikTok account to submit videos',
      color: 'from-pink-500 to-purple-500',
    },
    {
      name: 'LinkedIn',
      platform: 'linkedin' as const,
      description: 'Connect your LinkedIn account to submit posts',
      color: 'from-blue-600 to-blue-400',
    },
  ];

  if (loading) {
    return (
      <div className="p-8">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Connect Platforms</h1>
      <p className="text-muted-foreground mb-8">
        Connect your social media accounts to start submitting content
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {platforms.map((platform) => {
          const isConnected = accounts.some(acc => acc.platform === platform.platform);
          const account = accounts.find(acc => acc.platform === platform.platform);

          return (
            <div key={platform.platform} className="bg-card border border-border rounded-lg p-6">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${platform.color} mb-4 flex items-center justify-center`}>
                <Link2 className="w-6 h-6 text-white" />
              </div>

              <h3 className="text-xl font-semibold mb-2">{platform.name}</h3>
              <p className="text-muted-foreground text-sm mb-4">{platform.description}</p>

              {isConnected ? (
                <div className="flex items-center gap-2 text-green-500">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Connected as @{account?.platform_username}</span>
                </div>
              ) : (
                <button
                  onClick={() => handleConnect(platform.platform)}
                  className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
                >
                  Connect {platform.name}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
