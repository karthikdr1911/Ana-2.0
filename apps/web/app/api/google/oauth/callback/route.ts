import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

async function exchangeCodeForTokens(code: string) {
  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    `${process.env.BASE_URL}/api/google/oauth/callback`
  );
  const { tokens } = await oauth2.getToken(code);
  return tokens;
}

async function upsertTokens(tokens: any) {
  const resp = await fetch(`${process.env.SUPABASE_URL}/rest/v1/app_user?select=id&email=eq.${encodeURIComponent(process.env.APP_SINGLE_USER_EMAIL!)}`, {
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`
    }
  });
  const [user] = await resp.json();
  const body = {
    app_user_id: user.id,
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    scope: tokens.scope,
    token_type: tokens.token_type,
    expiry_date: new Date(tokens.expiry_date).toISOString()
  };

  await fetch(`${process.env.SUPABASE_URL}/rest/v1/google_tokens`, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates"
    },
    body: JSON.stringify(body)
  });
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect("/?oauth_error=missing_code");
  const tokens = await exchangeCodeForTokens(code);
  await upsertTokens(tokens);
  return NextResponse.redirect("/?oauth=success");
}
