-- Users (single-user app)
create table if not exists app_user (
  id uuid primary key default gen_random_uuid(),
  email text unique not null
);

-- Insert default user
insert into app_user (email) values ('karthik.dr@gmail.com')
on conflict (email) do nothing;

-- Google OAuth tokens (single row for you)
create table if not exists google_tokens (
  id uuid primary key default gen_random_uuid(),
  app_user_id uuid not null references app_user(id) on delete cascade,
  access_token text not null,
  refresh_token text not null,
  scope text not null,  
  token_type text not null,
  expiry_date timestamptz not null,
  created_at timestamptz default now()
);

-- Track events Ana created (write/delete only from this list)
create table if not exists events_ana_created (
  id uuid primary key default gen_random_uuid(),
  gcal_event_id text not null,
  title text not null,
  start_tz timestamptz not null,
  end_tz timestamptz not null,
  created_at timestamptz default now()
);

-- Daily brief preferences
create table if not exists daily_brief_prefs (
  id uuid primary key default gen_random_uuid(),
  app_user_id uuid not null references app_user(id) on delete cascade,
  timezone text not null default 'Asia/Kolkata',
  send_time_local time not null, -- e.g., '08:00:00'
  last_sent_at timestamptz
);

-- Debug logs (optional)
create table if not exists agent_logs (
  id uuid primary key default gen_random_uuid(),
  input jsonb,
  output jsonb,
  tools_used text[],
  created_at timestamptz default now()
);
