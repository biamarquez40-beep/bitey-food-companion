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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      meal_entries: {
        Row: {
          calories: number
          carbs_g: number
          created_at: string
          eaten_at: string
          fat_g: number
          fiber_g: number | null
          id: string
          is_estimated: boolean
          items: NonNullable<Json>
          meal_type: string
          name: string
          notes: string | null
          photo_path: string | null
          protein_g: number
          sodium_mg: number | null
          source: string
          sugar_g: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calories?: number
          carbs_g?: number
          created_at?: string
          eaten_at?: string
          fat_g?: number
          fiber_g?: number | null
          id?: string
          is_estimated?: boolean
          items?: NonNullable<Json>
          meal_type?: string
          name: string
          notes?: string | null
          photo_path?: string | null
          protein_g?: number
          sodium_mg?: number | null
          source?: string
          sugar_g?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          calories?: number
          carbs_g?: number
          created_at?: string
          eaten_at?: string
          fat_g?: number
          fiber_g?: number | null
          id?: string
          is_estimated?: boolean
          items?: NonNullable<Json>
          meal_type?: string
          name?: string
          notes?: string | null
          photo_path?: string | null
          protein_g?: number
          sodium_mg?: number | null
          source?: string
          sugar_g?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          activity_level: string | null
          age: number | null
          allergies: string[]
          avatar_url: string | null
          budget: string | null
          carbs_target_g: number | null
          created_at: string
          cuisines: string[]
          daily_calorie_target: number | null
          diet_preferences: string[]
          display_name: string | null
          fat_target_g: number | null
          goal: string | null
          height_cm: number | null
          id: string
          location: string | null
          notify_meal_reminders: boolean
          notify_water_reminders: boolean
          notify_weekly_report: boolean
          onboarded: boolean
          protein_target_g: number | null
          sex: string | null
          share_anonymous_insights: boolean
          updated_at: string
          water_target_ml: number
          weight_kg: number | null
          xp: number
        }
        ComputedFields: never
        Insert: {
          activity_level?: string | null
          age?: number | null
          allergies?: string[]
          avatar_url?: string | null
          budget?: string | null
          carbs_target_g?: number | null
          created_at?: string
          cuisines?: string[]
          daily_calorie_target?: number | null
          diet_preferences?: string[]
          display_name?: string | null
          fat_target_g?: number | null
          goal?: string | null
          height_cm?: number | null
          id: string
          location?: string | null
          notify_meal_reminders?: boolean
          notify_water_reminders?: boolean
          notify_weekly_report?: boolean
          onboarded?: boolean
          protein_target_g?: number | null
          sex?: string | null
          share_anonymous_insights?: boolean
          updated_at?: string
          water_target_ml?: number
          weight_kg?: number | null
          xp?: number
        }
        Update: {
          activity_level?: string | null
          age?: number | null
          allergies?: string[]
          avatar_url?: string | null
          budget?: string | null
          carbs_target_g?: number | null
          created_at?: string
          cuisines?: string[]
          daily_calorie_target?: number | null
          diet_preferences?: string[]
          display_name?: string | null
          fat_target_g?: number | null
          goal?: string | null
          height_cm?: number | null
          id?: string
          location?: string | null
          notify_meal_reminders?: boolean
          notify_water_reminders?: boolean
          notify_weekly_report?: boolean
          onboarded?: boolean
          protein_target_g?: number | null
          sex?: string | null
          share_anonymous_insights?: boolean
          updated_at?: string
          water_target_ml?: number
          weight_kg?: number | null
          xp?: number
        }
        Relationships: []
      }
      water_logs: {
        Row: {
          amount_ml: number
          id: string
          logged_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_ml: number
          id?: string
          logged_at?: string
          user_id: string
        }
        Update: {
          amount_ml?: number
          id?: string
          logged_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
