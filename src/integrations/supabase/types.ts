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
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          amount: number | null
          created_at: string
          id: string
          reason: string
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          amount?: number | null
          created_at?: string
          id?: string
          reason: string
          target_user_id: string
        }
        Update: {
          action?: string
          admin_id?: string
          amount?: number | null
          created_at?: string
          id?: string
          reason?: string
          target_user_id?: string
        }
        Relationships: []
      }
      beneficiaries: {
        Row: {
          bank: string | null
          country: string | null
          created_at: string
          iban: string
          id: string
          name: string
          swift: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bank?: string | null
          country?: string | null
          created_at?: string
          iban: string
          id?: string
          name: string
          swift?: string | null
          user_id?: string
        }
        Update: {
          bank?: string | null
          country?: string | null
          created_at?: string
          iban?: string
          id?: string
          name?: string
          swift?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beneficiaries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_ips: {
        Row: {
          created_at: string
          created_by: string | null
          ip: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ip: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ip?: string
          reason?: string | null
        }
        Relationships: []
      }
      cards: {
        Row: {
          balance: number
          created_at: string
          cvv: string
          exp_month: number
          exp_year: number
          frozen: boolean
          id: string
          label: string
          pan: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          cvv: string
          exp_month: number
          exp_year: number
          frozen?: boolean
          id?: string
          label?: string
          pan: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          cvv?: string
          exp_month?: number
          exp_year?: number
          frozen?: boolean
          id?: string
          label?: string
          pan?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          message: string
          name: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          message: string
          name: string
          topic?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
          topic?: string | null
        }
        Relationships: []
      }
      deposit_rates: {
        Row: {
          active: boolean
          rate: number
          tenor_months: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          rate: number
          tenor_months: number
        }
        Update: {
          active?: boolean
          rate?: number
          tenor_months?: number
        }
        Relationships: []
      }
      funding_requests: {
        Row: {
          admin_note: string | null
          amount: number
          created_at: string
          decided_at: string | null
          decided_by: string | null
          details: NonNullable<Json>
          id: string
          kind: string
          method: string
          network: string | null
          reference: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          details?: NonNullable<Json>
          id?: string
          kind: string
          method: string
          network?: string | null
          reference?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          details?: NonNullable<Json>
          id?: string
          kind?: string
          method?: string
          network?: string | null
          reference?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      holdings: {
        Row: {
          avg_cost: number
          id: string
          quantity: number
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avg_cost?: number
          id?: string
          quantity?: number
          symbol: string
          user_id: string
        }
        Update: {
          avg_cost?: number
          id?: string
          quantity?: number
          symbol?: string
          user_id?: string
        }
        Relationships: []
      }
      kyc_documents: {
        Row: {
          created_at: string
          doc_type: string
          id: string
          note: string | null
          path: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type: string
          id?: string
          note?: string | null
          path: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          doc_type?: string
          id?: string
          note?: string | null
          path?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          filled_at: string | null
          id: string
          limit_price: number | null
          order_type: string
          quantity: number
          side: string
          status: string
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filled_at?: string | null
          id?: string
          limit_price?: number | null
          order_type?: string
          quantity: number
          side: string
          status?: string
          symbol: string
          user_id: string
        }
        Update: {
          created_at?: string
          filled_at?: string | null
          id?: string
          limit_price?: number | null
          order_type?: string
          quantity?: number
          side?: string
          status?: string
          symbol?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          active: boolean
          created_at: string
          details: NonNullable<Json>
          id: string
          kind: string
          label: string
          network: string | null
          sort: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          kind: string
          label: string
          network?: string | null
          sort?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          kind?: string
          label?: string
          network?: string | null
          sort?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          base_currency: string
          blocked: boolean
          bonus: number
          country: string | null
          created_at: string
          disclaimer_accepted_at: string | null
          email: string
          first_name: string | null
          iban: string | null
          id: string
          last_ip: string | null
          last_name: string | null
          last_seen_at: string | null
          must_change_password: boolean
          phone: string | null
          product: string
          promo_code: string | null
          tax_residence: string | null
          terms_accepted_at: string | null
          tier: string
          username: string
          virtual_balance: number
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          base_currency?: string
          blocked?: boolean
          bonus?: number
          country?: string | null
          created_at?: string
          disclaimer_accepted_at?: string | null
          email: string
          first_name?: string | null
          iban?: string | null
          id: string
          last_ip?: string | null
          last_name?: string | null
          last_seen_at?: string | null
          must_change_password?: boolean
          phone?: string | null
          product?: string
          promo_code?: string | null
          tax_residence?: string | null
          terms_accepted_at?: string | null
          tier?: string
          username: string
          virtual_balance?: number
        }
        Update: {
          account_type?: string
          base_currency?: string
          blocked?: boolean
          bonus?: number
          country?: string | null
          created_at?: string
          disclaimer_accepted_at?: string | null
          email?: string
          first_name?: string | null
          iban?: string | null
          id?: string
          last_ip?: string | null
          last_name?: string | null
          last_seen_at?: string | null
          must_change_password?: boolean
          phone?: string | null
          product?: string
          promo_code?: string | null
          tax_residence?: string | null
          terms_accepted_at?: string | null
          tier?: string
          username?: string
          virtual_balance?: number
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          created_by: string | null
          expires_at: string | null
          max_uses: number
          note: string | null
          uses: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          max_uses?: number
          note?: string | null
          uses?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          max_uses?: number
          note?: string | null
          uses?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          awards: NonNullable<Json>
          awards_enabled: boolean
          awards_heading: string
          brand_mark: string
          brand_name: string
          brand_suffix: string
          copyright: string
          footer_text: string
          id: number
          tagline: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          awards?: NonNullable<Json>
          awards_enabled?: boolean
          awards_heading?: string
          brand_mark?: string
          brand_name?: string
          brand_suffix?: string
          copyright?: string
          footer_text?: string
          id?: number
          tagline?: string
          updated_at?: string
        }
        Update: {
          awards?: NonNullable<Json>
          awards_enabled?: boolean
          awards_heading?: string
          brand_mark?: string
          brand_name?: string
          brand_suffix?: string
          copyright?: string
          footer_text?: string
          id?: number
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      term_deposits: {
        Row: {
          closed_at: string | null
          id: string
          matures_at: string
          opened_at: string
          payout: number | null
          principal: number
          rate: number
          status: string
          tenor_months: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          id?: string
          matures_at: string
          opened_at?: string
          payout?: number | null
          principal: number
          rate: number
          status?: string
          tenor_months: number
          user_id: string
        }
        Update: {
          closed_at?: string | null
          id?: string
          matures_at?: string
          opened_at?: string
          payout?: number | null
          principal?: number
          rate?: number
          status?: string
          tenor_months?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "term_deposits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          note: string | null
          price: number | null
          quantity: number | null
          symbol: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          kind: string
          note?: string | null
          price?: number | null
          quantity?: number | null
          symbol?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          price?: number | null
          quantity?: number | null
          symbol?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_disclaimer: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      admin_adjust: {
        Args: {
          _delta: number
          _field: string
          _reason: string
          _target: string
        }
        Returns: undefined
      }
      admin_block_ip: {
        Args: { _ip: string; _reason: string }
        Returns: undefined
      }
      admin_create_promo_code: {
        Args: {
          _code: string
          _expires_at: string
          _max_uses: number
          _note: string
        }
        Returns: string
      }
      admin_delete_client_data: {
        Args: { _target: string }
        Returns: undefined
      }
      admin_set_blocked: {
        Args: { _blocked: boolean; _target: string }
        Returns: undefined
      }
      admin_set_promo_active: {
        Args: { _active: boolean; _code: string }
        Returns: undefined
      }
      admin_set_tier: {
        Args: { _target: string; _tier: string }
        Returns: undefined
      }
      admin_unblock_ip: { Args: { _ip: string }; Returns: undefined }
      assert_caller_allowed: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      available_balance: { Args: { _uid: string }; Returns: number }
      caller_blocked: { Args: Record<PropertyKey, never>; Returns: boolean }
      card_transfer: {
        Args: { _amount: number; _card: string; _load: boolean }
        Returns: undefined
      }
      check_promo_code: { Args: { _code: string }; Returns: boolean }
      clear_password_flag: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_card: { Args: { _label: string }; Returns: string }
      create_funding_request: {
        Args: {
          _amount: number
          _details: Json
          _kind: string
          _method: string
          _network: string
          _reference: string
        }
        Returns: string
      }
      decide_funding_request: {
        Args: { _approve: boolean; _id: string; _note: string }
        Returns: undefined
      }
      gen_iban: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_ip_blocked: { Args: { _ip: string }; Returns: boolean }
      open_term_deposit: {
        Args: { _amount: number; _tenor: number }
        Returns: string
      }
      place_trade: {
        Args: { _price: number; _qty: number; _side: string; _symbol: string }
        Returns: undefined
      }
      redeem_term_deposit: { Args: { _id: string }; Returns: number }
      request_ip: { Args: Record<PropertyKey, never>; Returns: string }
      review_kyc_document: {
        Args: { _approve: boolean; _id: string; _note: string }
        Returns: undefined
      }
      set_card_frozen: {
        Args: { _card: string; _frozen: boolean }
        Returns: undefined
      }
      submit_kyc_document: {
        Args: { _doc_type: string; _path: string }
        Returns: undefined
      }
      touch_seen: { Args: Record<PropertyKey, never>; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
