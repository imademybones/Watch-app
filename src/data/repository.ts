import { hasSupabaseConfig } from '../services/supabaseClient'
import { localRepository } from './localRepository'
import type { Repository } from './repositoryTypes'
import { supabaseRepository } from './supabaseRepository'

export type { Repository } from './repositoryTypes'

export const usingSharedSync = hasSupabaseConfig()

/**
 * Picks the Supabase-backed repository when a project is configured
 * (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY), so the watchlist syncs
 * across devices. Falls back to this browser's localStorage otherwise.
 */
export const repository: Repository = usingSharedSync ? supabaseRepository : localRepository
