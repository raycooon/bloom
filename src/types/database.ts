export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

/**
 * Hand-written mirror of the Phase 2 migrations in supabase/migrations. Regenerate
 * with `supabase gen types typescript` once a project is linked; keep this file in
 * sync with the SQL until then.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string
          avatar_preset: string
          avatar_config: Json
          current_level: number
          total_xp: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          display_name: string
          avatar_preset?: string
          avatar_config?: Json
          current_level?: number
          total_xp?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          display_name?: string
          avatar_preset?: string
          avatar_config?: Json
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          user_id: string
          timezone: string
          profile_visibility: 'private' | 'friends' | 'public'
          show_focus_activity: boolean
          notification_preferences: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          timezone?: string
          profile_visibility?: 'private' | 'friends' | 'public'
          show_focus_activity?: boolean
          notification_preferences?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          timezone?: string
          profile_visibility?: 'private' | 'friends' | 'public'
          show_focus_activity?: boolean
          notification_preferences?: Json
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      is_username_available: {
        Args: { candidate: string }
        Returns: boolean
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
