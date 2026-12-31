import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type FcfsApplicationRow = {
  id: string;
  x_handle: string;
  wallet: string;
  reply_url: string;
  reply_status_id: string;
  status: "verified" | "approved" | "rejected";
  source: string;
  verified_at: string;
  created_at: string;
};

let adminClient: SupabaseClient | null = null;
let publicClient: SupabaseClient | null = null;

/**
 * Server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Returns null cleanly when env vars are not configured yet.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

  if (!adminClient) {
    adminClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return adminClient;
}

/**
 * Browser-safe Supabase client for zero-delay Realtime subscriptions
 * on public aggregate tables (like site_metrics).
 */
export function getSupabasePublic(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  if (!publicClient) {
    publicClient = createClient(url, anonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
  }
  return publicClient;
}
