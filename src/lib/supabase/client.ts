// Supabase connection for code that runs in the browser (buttons, forms).
import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./config";

export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
