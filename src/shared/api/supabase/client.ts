import { createClient } from '@supabase/supabase-js'
import type { Database } from './database'
import { supabaseConfig as config } from './config'

export { readSupabaseConfig } from './config'

export const supabase = config ? createClient<Database>(config.url, config.key, {
  auth: {
    flowType: 'implicit',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: `frontend-lab-auth:${config.url}`,
  },
}) : null

export const supabaseProject = config?.url ?? null
