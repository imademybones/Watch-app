import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export function hasSupabaseConfig(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
}

let client: SupabaseClient | undefined

/** Returns the shared Supabase client, or undefined if it isn't configured. */
export function getSupabaseClient(): SupabaseClient | undefined {
  if (!hasSupabaseConfig()) return undefined
  if (!client) {
    client = createClient(SUPABASE_URL as string, SUPABASE_ANON_KEY as string)
  }
  return client
}
