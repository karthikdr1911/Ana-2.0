import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

async function getOAuth() {
  const oauth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    `${process.env.BASE_URL}/api/google/oauth/callback`
  );

  // Fetch latest tokens from Supabase
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/google_tokens?select=*&order=created_at.desc`, {
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`
    }
  });
  const [row] = await r.json();
  oauth.setCredentials({
    access_token: row.access_token,
    refresh_token: row.refresh_token
  });
  return oauth;
}

export async function GET(req: NextRequest) {
  try {
    const oauth = await getOAuth();
    const calendar = google.calendar({ version: "v3", auth: oauth });

    const now = new Date();
    const max = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const events = await calendar.events.list({
      calendarId: "primary",
      timeMin: now.toISOString(),
      timeMax: max.toISOString(),
      singleEvents: true,
      orderBy: "startTime"
    });

    return NextResponse.json({ items: events.data.items ?? [] });
  } catch (error) {
    console.error("Error fetching agenda:", error);
    return NextResponse.json(
      { error: "Failed to fetch agenda" },
      { status: 500 }
    );
  }
}
