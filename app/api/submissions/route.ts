import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { PlatformService } from '@/lib/services/platform-service';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Detect platform
    const platform = PlatformService.detectPlatform(url);
    if (!platform) {
      return NextResponse.json(
        { error: 'Unsupported platform. Please use TikTok or LinkedIn URLs.' },
        { status: 400 }
      );
    }

    // Validate URL format
    if (!PlatformService.validateUrl(url, platform)) {
      return NextResponse.json(
        { error: `Invalid ${platform} URL format` },
        { status: 400 }
      );
    }

    // Get creator account for this platform
    const { data: creatorAccount } = await supabase
      .from('creator_accounts')
      .select('id')
      .eq('user_id', user.id)
      .eq('platform', platform)
      .single();

    if (!creatorAccount) {
      return NextResponse.json(
        { error: `Please connect your ${platform} account first` },
        { status: 400 }
      );
    }

    // Create submission
    const { data: submission, error: submissionError } = await supabase
      .from('submissions')
      .insert({
        user_id: user.id,
        creator_account_id: creatorAccount.id,
        platform,
        post_url: url,
        status: 'pending',
      })
      .select()
      .single();

    if (submissionError) {
      return NextResponse.json({ error: submissionError.message }, { status: 500 });
    }

    // Fetch initial metrics
    const metrics = await PlatformService.fetchMetrics(url, platform);

    // Save metrics
    const { error: metricsError } = await supabase
      .from('metrics')
      .insert({
        submission_id: submission.id,
        views: metrics.views,
        likes: metrics.likes,
        comments: metrics.comments,
        shares: metrics.shares,
      });

    if (metricsError) {
      return NextResponse.json({ error: metricsError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, submission });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
