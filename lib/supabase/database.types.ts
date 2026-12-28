export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      guestbook_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          name: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          name: string
          wedding_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          name?: string
          wedding_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guestbook_messages_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          created_at: string
          id: string
          name: string
          note: string
          rsvp_id: string | null
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          note?: string
          rsvp_id?: string | null
          wedding_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          note?: string
          rsvp_id?: string | null
          wedding_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guests_rsvp_id_fkey"
            columns: ["rsvp_id"]
            isOneToOne: false
            referencedRelation: "rsvps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guests_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      preview_leads: {
        Row: {
          created_at: string
          email: string
          follow_up_sent_at: string | null
          id: string
          locale: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          follow_up_sent_at?: string | null
          id?: string
          locale?: string
        }
        Update: {
          created_at?: string
          email?: string
          follow_up_sent_at?: string | null
          id?: string
          locale?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
        }
        Relationships: []
      }
      rsvps: {
        Row: {
          adults: number
          attending: boolean
          children: number
          created_at: string
          diet: string
          diet_note: string
          id: string
          message: string
          name: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          adults?: number
          attending: boolean
          children?: number
          created_at?: string
          diet?: string
          diet_note?: string
          id?: string
          message?: string
          name: string
          wedding_id: string
        }
        Update: {
          adults?: number
          attending?: boolean
          children?: number
          created_at?: string
          diet?: string
          diet_note?: string
          id?: string
          message?: string
          name?: string
          wedding_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rsvps_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      wedding_photos: {
        Row: {
          caption: string
          created_at: string
          id: string
          kind: string
          sort_order: number
          storage_path: string
          title: string
          wedding_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string
          created_at?: string
          id?: string
          kind: string
          sort_order?: number
          storage_path: string
          title?: string
          wedding_id: string
        }
        Update: {
          caption?: string
          created_at?: string
          id?: string
          kind?: string
          sort_order?: number
          storage_path?: string
          title?: string
          wedding_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wedding_photos_wedding_id_fkey"
            columns: ["wedding_id"]
            isOneToOne: false
            referencedRelation: "weddings"
            referencedColumns: ["id"]
          },
        ]
      }
      weddings: {
        Row: {
          bilingual_enabled: boolean
          bride_label: string
          bride_name: string
          bride_name_en: string
          bride_parents: string
          bride_parents_relation: string
          content_en: NonNullable<Json>
          created_at: string
          dress_code: string
          event_date: string | null
          expires_at: string | null
          groom_label: string
          groom_name: string
          groom_name_en: string
          groom_parents: string
          groom_parents_relation: string
          id: string
          is_demo: boolean
          moments_style: string
          owner_id: string
          paid_at: string | null
          plan: string
          primary_locale: string
          schedule: NonNullable<Json>
          seal: string
          show_dress_code: boolean
          show_family: boolean
          show_rsvp: boolean
          show_schedule: boolean
          slug: string
          status: string
          stripe_checkout_session_id: string | null
          tagline: string
          template_id: string
          thanks_message: string
          theme: string
          timezone: string
          updated_at: string
          venue_address: string
          venue_hall: string
          venue_lat: number | null
          venue_lng: number | null
          venue_name: string
          venue_name_en: string
        }
        ComputedFields: never
        Insert: {
          bilingual_enabled?: boolean
          bride_label?: string
          bride_name?: string
          bride_name_en?: string
          bride_parents?: string
          bride_parents_relation?: string
          content_en?: NonNullable<Json>
          created_at?: string
          dress_code?: string
          event_date?: string | null
          expires_at?: string | null
          groom_label?: string
          groom_name?: string
          groom_name_en?: string
          groom_parents?: string
          groom_parents_relation?: string
          id?: string
          is_demo?: boolean
          moments_style?: string
          owner_id: string
          paid_at?: string | null
          plan?: string
          primary_locale?: string
          schedule?: NonNullable<Json>
          seal?: string
          show_dress_code?: boolean
          show_family?: boolean
          show_rsvp?: boolean
          show_schedule?: boolean
          slug: string
          status?: string
          stripe_checkout_session_id?: string | null
          tagline?: string
          template_id?: string
          thanks_message?: string
          theme?: string
          timezone?: string
          updated_at?: string
          venue_address?: string
          venue_hall?: string
          venue_lat?: number | null
          venue_lng?: number | null
          venue_name?: string
          venue_name_en?: string
        }
        Update: {
          bilingual_enabled?: boolean
          bride_label?: string
          bride_name?: string
          bride_name_en?: string
          bride_parents?: string
          bride_parents_relation?: string
          content_en?: NonNullable<Json>
          created_at?: string
          dress_code?: string
          event_date?: string | null
          expires_at?: string | null
          groom_label?: string
          groom_name?: string
          groom_name_en?: string
          groom_parents?: string
          groom_parents_relation?: string
          id?: string
          is_demo?: boolean
          moments_style?: string
          owner_id?: string
          paid_at?: string | null
          plan?: string
          primary_locale?: string
          schedule?: NonNullable<Json>
          seal?: string
          show_dress_code?: boolean
          show_family?: boolean
          show_rsvp?: boolean
          show_schedule?: boolean
          slug?: string
          status?: string
          stripe_checkout_session_id?: string | null
          tagline?: string
          template_id?: string
          thanks_message?: string
          theme?: string
          timezone?: string
          updated_at?: string
          venue_address?: string
          venue_hall?: string
          venue_lat?: number | null
          venue_lng?: number | null
          venue_name?: string
          venue_name_en?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_preview_leads_due_for_follow_up: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          id: string
          locale: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
