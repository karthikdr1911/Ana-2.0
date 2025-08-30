import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { google } from "googleapis";
import { getOAuthClient } from "@/lib/google";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

// Tool handlers
async function tool_fetch_agenda() {
  const oauth = await getOAuthClient();
  const calendar = google.calendar({ version: "v3", auth: oauth });
  const now = new Date();
  const max = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  
  const { data } = await calendar.events.list({
    calendarId: "primary",
    timeMin: now.toISOString(),
    timeMax: max.toISOString(),
    singleEvents: true,
    orderBy: "startTime"
  });
  
  return { items: data.items ?? [] };
}

async function tool_create_calendar_event(args: any) {
  const { summary, description, startISO, endISO, timezone, location } = args;
  const oauth = await getOAuthClient();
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
      "Content-Type": "application/json",
      "Prefer": "return=minimal"
    },
    body: JSON.stringify({
      gcal_event_id: res.data.id,
      title: summary,
      start_tz: startISO,
      end_tz: endISO
    })
  });

  return { created: true, event: res.data };
}

async function tool_delete_calendar_event(args: { gcal_event_id: string }) {
  const { gcal_event_id } = args;

  // Ensure Ana-created
  const chk = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/events_ana_created?select=id&gcal_event_id=eq.${encodeURIComponent(gcal_event_id)}`,
    {
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`
      }
    }
  );
  
  const [row] = await chk.json();
  if (!row) return { ok: false, error: "Not Ana-created" };

  const oauth = await getOAuthClient();
  const calendar = google.calendar({ version: "v3", auth: oauth });
  
  try {
    await calendar.events.delete({ 
      calendarId: "primary", 
      eventId: gcal_event_id 
    });
    
    // Remove from tracking
    await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/events_ana_created?gcal_event_id=eq.${encodeURIComponent(gcal_event_id)}`,
      {
        method: "DELETE",
        headers: {
          apikey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY!}`
        }
      }
    );
    
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error.message };
  }
}

async function tool_send_daily_brief() {
  const oauth = await getOAuthClient();
  const gmail = google.gmail({ version: "v1", auth: oauth });
  const calendar = google.calendar({ version: "v3", auth: oauth });

  // Get next 24h agenda
  const now = new Date();
  const max = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  
  const { data } = await calendar.events.list({
    calendarId: "primary",
    timeMin: now.toISOString(),
    timeMax: max.toISOString(),
    singleEvents: true,
    orderBy: "startTime"
  });

  const items = data.items ?? [];
  const eventList = items.map(ev => {
    const start = ev.start?.dateTime ?? ev.start?.date;
    const end = ev.end?.dateTime ?? ev.end?.date;
    return `<li><b>${ev.summary ?? "(no title)"}</b> — ${start} → ${end} ${ev.location ? " • " + ev.location : ""}</li>`;
  }).join("");

  // Create email
  const emailContent = [
    `From: ${process.env.APP_SINGLE_USER_EMAIL}`,
    `To: ${process.env.APP_SINGLE_USER_EMAIL}`,
    'Subject: Ana • Daily Brief',
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset="UTF-8"',
    '',
    `<div style="font-family:Arial">
      <h3>Ana • Daily Brief</h3>
      <p>Good day, Karthik. Here's the next 24h:</p>
      <ul>${eventList || "<li>No events</li>"}</ul>
    </div>`
  ].join('\r\n');

  // Send email
  const encodedMessage = Buffer.from(emailContent)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: encodedMessage }
  });

  return { sent: true, items: items.length };
}

// Tool schema for the model
const tools = [
  {
    type: "function" as const,
    function: {
      name: "fetch_agenda",
      description: "Fetch upcoming events for the next 48 hours from the user's calendar.",
      parameters: { 
        type: "object", 
        properties: {},
        additionalProperties: false 
      }
    }
  },
  {
    type: "function" as const,
    function: {
      name: "create_calendar_event",
      description: "Create a calendar event; Ana will only delete events she created.",
      parameters: {
        type: "object",
        required: ["summary", "startISO", "endISO", "timezone"],
        properties: {
          summary: { type: "string" },
          description: { type: "string" },
          startISO: { type: "string", description: "ISO 8601 datetime" },
          endISO: { type: "string", description: "ISO 8601 datetime" },
          timezone: { type: "string", description: "IANA timezone e.g. Asia/Kolkata" },
          location: { type: "string" }
        }
      }
    }
  },
  {
    type: "function" as const,
    function: {
      name: "delete_calendar_event",
      description: "Delete a calendar event ONLY if it was created by Ana.",
      parameters: {
        type: "object",
        required: ["gcal_event_id"],
        properties: { 
          gcal_event_id: { 
            type: "string",
            description: "Google Calendar event ID"
          } 
        }
      }
    }
  },
  {
    type: "function" as const,
    function: {
      name: "send_daily_brief",
      description: "Generate and email the daily brief to the user's Gmail.",
      parameters: { 
        type: "object", 
        properties: {},
        additionalProperties: false 
      }
    }
  }
];

const SYSTEM_PROMPT = `
You are Ana 2.0, a personal AI executive assistant for Karthik.
- You may READ ALL calendar events for briefings and conflict checks.
- You may CREATE events and DELETE ONLY events that Ana created (tracked in events_ana_created).
- Always confirm with the user before creating or deleting events.
- For scheduling, consider existing events and suggest non-conflicting slots.
- Keep responses concise.
`;

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();
    
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: "Message is required and must be a string" },
        { status: 400 }
      );
    }

    // First round: ask the model what to do
    const chat = await openai.chat.completions.create({
      model: "gpt-4-1106-preview", // or your preferred model
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message }
      ],
      tools,
      tool_choice: "auto"
    });

    const responseMessage = chat.choices[0].message;
    const toolCalls = responseMessage.tool_calls;

    // If no tool call, return the model's response
    if (!toolCalls || toolCalls.length === 0) {
      return NextResponse.json({ 
        reply: responseMessage.content || "I don't have a response for that." 
      });
    }

    // Execute the tool calls in parallel
    const toolResults = await Promise.all(
      toolCalls.map(async (toolCall) => {
        if (toolCall.type !== "function") {
          return {
            tool_call_id: toolCall.id,
            output: JSON.stringify({ error: "Unknown tool call type" })
          };
        }

        try {
          const args = JSON.parse(toolCall.function.arguments);
          let result;
          
          switch (toolCall.function.name) {
            case "fetch_agenda":
              result = await tool_fetch_agenda();
              break;
            case "create_calendar_event":
              result = await tool_create_calendar_event(args);
              break;
            case "delete_calendar_event":
              result = await tool_delete_calendar_event(args);
              break;
            case "send_daily_brief":
              result = await tool_send_daily_brief();
              break;
            default:
              result = { error: `Unknown tool: ${toolCall.function.name}` };
          }

          return {
            tool_call_id: toolCall.id,
            output: JSON.stringify(result)
          };
        } catch (error: any) {
          return {
            tool_call_id: toolCall.id,
            output: JSON.stringify({ 
              error: error.message || "An error occurred" 
            })
          };
        }
      })
    );

    // Get the final response from the model
    const finalResponse = await openai.chat.completions.create({
      model: "gpt-4-1106-preview", // or your preferred model
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message },
        { role: "assistant", content: null, tool_calls: toolCalls },
        ...toolResults.map((result, i) => ({
          role: "tool" as const,
          tool_call_id: result.tool_call_id,
          content: result.output
        }))
      ]
    });

    return NextResponse.json({ 
      reply: finalResponse.choices[0].message.content || "I've completed the requested action.",
      toolResults: toolResults.map(r => JSON.parse(r.output))
    });

  } catch (error: any) {
    console.error("Agent error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred processing your request" },
      { status: 500 }
    );
  }
}

export const dynamic = 'force-dynamic'; // Ensure we don't cache API responses
