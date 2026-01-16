import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  const csrfState = Math.random().toString(36).substring(7);
  const redirectUri = `${request.nextUrl.origin}/api/auth/tiktok/callback`;

  const url = `https://www.tiktok.com/v2/auth/authorize/?client_key=${process.env.TIKTOK_CLIENT_KEY}&scope=user.info.basic,video.list&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${csrfState}`;

  // Store state in cookie for verification
  const response = NextResponse.redirect(url);
  response.cookies.set('tiktok_oauth_state', csrfState, { httpOnly: true, maxAge: 600 });
  response.cookies.set('user_id', user.id, { httpOnly: true, maxAge: 600 });

  return response;
}
