import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { RankedSnapshotRow } from '../lib/ranking'

export interface UserProfile {
  user_id: string
  display_name: string
}

export function useRankedSnapshot(days = 30) {
  return useQuery<RankedSnapshotRow[]>({
    queryKey: ['ranked_snapshot', days],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('ranked_snapshot', { p_days: days })
      if (error) throw error
      return (data ?? []) as RankedSnapshotRow[]
    },
  })
}

export function useAllUserProfiles() {
  return useQuery<UserProfile[]>({
    queryKey: ['user_profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('user_id, display_name')
        .order('display_name', { ascending: true })
      if (error) throw error
      return (data ?? []) as UserProfile[]
    },
  })
}

export function useMyUserProfile() {
  return useQuery<UserProfile | null>({
    queryKey: ['my_user_profile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return null
      // La RLS permette di leggere tutti i profili (per la classifica): filtrare sempre per utente.
      const { data, error } = await supabase
        .from('user_profiles')
        .select('user_id, display_name')
        .eq('user_id', user.id)
        .maybeSingle()
      if (error) throw error
      return data as UserProfile | null
    },
  })
}

export function useSaveDisplayName() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (displayName: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const { error } = await supabase
        .from('user_profiles')
        .upsert({ user_id: user.id, display_name: displayName.trim(), updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      if (error) throw error
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['my_user_profile'] })
      void qc.invalidateQueries({ queryKey: ['user_profiles'] })
      void qc.invalidateQueries({ queryKey: ['ranked_snapshot'] })
    },
  })
}
