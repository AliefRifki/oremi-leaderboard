import { supabase } from '@/lib/supabase';

export type MyProfile = { full_name: string; role: 'admin' | 'referee' };

/** null = signed in, but no staff profile yet (an admin has to grant a role). */
export async function getMyProfile(userId: string): Promise<MyProfile | null> {
  const { data, error } = await supabase.from('profiles').select('full_name, role').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}
