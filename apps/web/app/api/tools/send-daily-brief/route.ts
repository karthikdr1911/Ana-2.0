import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

function toRawEmail(to: string, subject: string, html: string) {
  const raw = Buffer.from([
    `From: ${to}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset="UTF-8"',
    '',
    html
  ].join('\r\n')).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return raw;
}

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

export async function POST(_req: NextRequest) {
  try {
    const oauth = await getOAuth();
    const gmail = google.gmail({ version: "v1", auth: oauth });

    // Minimal brief (later: render agenda, tasks, weather if enabled)
    const html = `<div style="font-family:Arial">
      <h3>Good morning, Karthik</h3>
      <p>Your agenda for the next 24–48h is attached in the app. (Next: include full HTML agenda here.)</p>
    </div>`;

    await gmail.users.messages.send({
      userId: "me",
      requestBody: { 
        raw: toRawEmail(process.env.APP_SINGLE_USER_EMAIL!, "Ana • Daily Brief", html) 
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error sending daily brief:", error);
    return NextResponse.json(
      { error: "Failed to send daily brief" },
      { status: 500 }
    );
  }
}
