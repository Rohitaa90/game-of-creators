import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  const savedState = request.cookies.get('tiktok_oauth_state')?.value;
  const userId = request.cookies.get('user_id')?.value;

  if (!code || !state || state !== savedState || !userId) {
    return NextResponse.redirect(new URL('/connect?error=invalid_state', request.url));
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: process.env.TIKTOK_CLIENT_KEY!,
        client_secret: process.env.TIKTOK_CLIENT_SECRET!,
        code,
        grant_type: 'authorization_code',
        redirect_uri: `${request.nextUrl.origin}/api/auth/tiktok/callback`,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      throw new Error('Failed to get access token');
    }

    // Get user info
    const userResponse = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,username,display_name', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
      },
    });

    const userData = await userResponse.json();

    // Save to database
    const supabase = await createClient();
    await supabase.from('creator_accounts').upsert({
      user_id: userId,
      platform: 'tiktok',
      platform_user_id: userData.data.user.open_id,
      platform_username: userData.data.user.username || userData.data.user.display_name,
    }, {
      onConflict: 'user_id,platform',
    });

    const response = NextResponse.redirect(new URL('/connect?success=tiktok', request.url));
    response.cookies.delete('tiktok_oauth_state');
    response.cookies.delete('user_id');
    return response;

  } catch (error) {
    console.error('TikTok OAuth error:', error);
    return NextResponse.redirect(new URL('/connect?error=oauth_failed', request.url));
  }
}
