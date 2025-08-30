import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

async function getOAuth() {
  const oauth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
    `${process.env.BASE_URL}/api/google/oauth/callback`
  );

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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { summary, description, startISO, endISO, timezone, location } = body;

    const oauth = await getOAuth();
    const calendar = google.calendar({ version: "v3", auth: oauth });

    const res = await calendar.events.insert({
      calendarId: "primary",
      requestBody: {
        summary, 
        description, 
        location,
        start: { dateTime: startISO, timeZone: timezone },
        end: { dateTime: endISO, timeZone: timezone }
      }
    });

    // Record in events_ana_created
    await fetch(`${process.env.SUPABASE_URL}/rest/v1/events_ana_created`, {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        gcal_event_id: res.data.id,
        title: summary,
        start_tz: startISO,
        end_tz: endISO
      })
    });

    return NextResponse.json({ ok: true, event: res.data });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Failed to create calendar event" },
      { status: 500 }
    );
  }
}
