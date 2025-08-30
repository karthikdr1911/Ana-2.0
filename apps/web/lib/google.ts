import { google } from "googleapis";

export async function getOAuthClient() {
  const oauth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    `${process.env.NEXTAUTH_URL}/api/google/oauth/callback`
  );

  // Load latest tokens from Supabase
  const response = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/google_tokens?select=*&order=created_at.desc&limit=1`,
    {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        'Content-Type': 'application/json',
      },
      next: { revalidate: 0 } // Always fetch fresh tokens
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch Google tokens: ${response.statusText}`);
  }

  const [tokens] = await response.json();
  
  if (!tokens) {
    throw new Error("No Google tokens found. Please connect your Google account first.");
  }

  oauth.setCredentials({
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expiry_date: new Date(tokens.expiry_date).getTime(),
  });

  return oauth;
}

export async function getCalendarClient() {
  const auth = await getOAuthClient();
  return google.calendar({ version: 'v3', auth });
}

export async function getGmailClient() {
  const auth = await getOAuthClient();
  return google.gmail({ version: 'v1', auth });
}
