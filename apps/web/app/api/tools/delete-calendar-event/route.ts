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
    const { gcal_event_id } = await req.json();

    // Ensure this event was created by Ana
    const chk = await fetch(`${process.env.SUPABASE_URL}/rest/v1/events_ana_created?select=id&gcal_event_id=eq.${encodeURIComponent(gcal_event_id)}`, {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`
      }
    });
    const [row] = await chk.json();
    if (!row) return NextResponse.json({ ok: false, error: "Not Ana-created" }, { status: 403 });

    const oauth = await getOAuth();
    const calendar = google.calendar({ version: "v3", auth: oauth });
    await calendar.events.delete({ calendarId: "primary", eventId: gcal_event_id });

    // Remove from our tracking
    await fetch(`${process.env.SUPABASE_URL}/rest/v1/events_ana_created?gcal_event_id=eq.${encodeURIComponent(gcal_event_id)}`, {
      method: "DELETE",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { error: "Failed to delete calendar event" },
      { status: 500 }
    );
  }
}
