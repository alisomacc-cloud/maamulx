import { createClient } from '@supabase/supabase-js'

// Hubi in magacyada halkan ku jira ay la mid yihiin kuwa ku jira faylkaaga .env (tusaale: VITE_SUPABASE_URL iyo VITE_SUPABASE_ANON_KEY)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error("Fadlan hubi in VITE_SUPABASE_URL iyo VITE_SUPABASE_ANON_KEY ay ka buuxaan faylkaaga .env")
}

export const supabase = createClient(supabaseUrl, supabaseKey)