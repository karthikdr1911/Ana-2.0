// infra/functions/daily-brief/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async () => {
  // TODO: pull prefs, compute IST run window, build agenda HTML, send via Gmail API
  return new Response("ok");
});
