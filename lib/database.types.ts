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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_logs: {
        Row: {
          action: string
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          metadata: Json
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          metadata?: Json
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          metadata?: Json
          user_id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string
          id: string
          image_path: string
          is_deleted: boolean
          is_visible: boolean
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image_path?: string
          is_deleted?: boolean
          is_visible?: boolean
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_path?: string
          is_deleted?: boolean
          is_visible?: boolean
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          code: string
          created_at: string | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_order_amount: number | null
          starts_at: string | null
          updated_at: string | null
          used_count: number | null
        }
        Insert: {
          code: string
          created_at?: string | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_amount?: number | null
          starts_at?: string | null
          updated_at?: string | null
          used_count?: number | null
        }
        Update: {
          code?: string
          created_at?: string | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_amount?: number | null
          starts_at?: string | null
          updated_at?: string | null
          used_count?: number | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string | null
          email: string | null
          first_order_at: string | null
          id: string
          last_order_at: string | null
          name: string | null
          order_count: number | null
          phone: string
          tags: string[] | null
          total_spent: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          first_order_at?: string | null
          id?: string
          last_order_at?: string | null
          name?: string | null
          order_count?: number | null
          phone: string
          tags?: string[] | null
          total_spent?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          first_order_at?: string | null
          id?: string
          last_order_at?: string | null
          name?: string | null
          order_count?: number | null
          phone?: string
          tags?: string[] | null
          total_spent?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_deleted: boolean
          is_visible: boolean
          question: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_visible?: boolean
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          is_visible?: boolean
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          after_image_path: string | null
          after_label: string
          before_image_path: string | null
          before_label: string
          created_at: string
          description: string
          id: string
          image_path: string
          is_deleted: boolean
          is_featured: boolean | null
          is_pinned: boolean
          is_visible: boolean
          service_type: string | null
          sort_order: number
          title: string
          type: string
          updated_at: string
          vehicle_info: string | null
        }
        Insert: {
          after_image_path?: string | null
          after_label?: string
          before_image_path?: string | null
          before_label?: string
          created_at?: string
          description?: string
          id?: string
          image_path?: string
          is_deleted?: boolean
          is_featured?: boolean | null
          is_pinned?: boolean
          is_visible?: boolean
          service_type?: string | null
          sort_order?: number
          title?: string
          type: string
          updated_at?: string
          vehicle_info?: string | null
        }
        Update: {
          after_image_path?: string | null
          after_label?: string
          before_image_path?: string | null
          before_label?: string
          created_at?: string
          description?: string
          id?: string
          image_path?: string
          is_deleted?: boolean
          is_featured?: boolean | null
          is_pinned?: boolean
          is_visible?: boolean
          service_type?: string | null
          sort_order?: number
          title?: string
          type?: string
          updated_at?: string
          vehicle_info?: string | null
        }
        Relationships: []
      }
      gallery_page_config: {
        Row: {
          content: Json
          id: string
          updated_at: string
        }
        Insert: {
          content?: Json
          id?: string
          updated_at?: string
        }
        Update: {
          content?: Json
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      section_templates: {
        Row: {
          id: string
          section_type: string
          label: string
          content: Json
          variant: string | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          section_type: string
          label: string
          content?: Json
          variant?: string | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          section_type?: string
          label?: string
          content?: Json
          variant?: string | null
          created_at?: string
          created_by?: string | null
        }
        Relationships: []
      }
      homepage_sections: {
        Row: {
          content: Json
          draft_content: Json | null
          duplicated_from: string | null
          id: string
          is_published: boolean
          is_visible: boolean
          key: string
          section_type: string
          sort_order: number
          title: string
          updated_at: string
          variant: string | null
        }
        Insert: {
          content?: Json
          draft_content?: Json | null
          duplicated_from?: string | null
          id?: string
          is_published?: boolean
          is_visible?: boolean
          key: string
          section_type?: string
          sort_order?: number
          title?: string
          updated_at?: string
          variant?: string | null
        }
        Update: {
          content?: Json
          draft_content?: Json | null
          duplicated_from?: string | null
          id?: string
          is_published?: boolean
          is_visible?: boolean
          key?: string
          section_type?: string
          sort_order?: number
          title?: string
          updated_at?: string
          variant?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "homepage_sections_duplicated_from_fkey"
            columns: ["duplicated_from"]
            isOneToOne: false
            referencedRelation: "homepage_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_logs: {
        Row: {
          change: number
          created_at: string | null
          id: string
          product_id: string
          reason: string
          reference_id: string | null
        }
        Insert: {
          change: number
          created_at?: string | null
          id?: string
          product_id: string
          reason: string
          reference_id?: string | null
        }
        Update: {
          change?: number
          created_at?: string | null
          id?: string
          product_id?: string
          reason?: string
          reference_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_logs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      media_library: {
        Row: {
          alt_text: string
          created_at: string
          file_size: number
          filename: string
          folder: string
          id: string
          mime_type: string
          path: string
          uploaded_by: string | null
        }
        Insert: {
          alt_text?: string
          created_at?: string
          file_size?: number
          filename: string
          folder?: string
          id?: string
          mime_type?: string
          path: string
          uploaded_by?: string | null
        }
        Update: {
          alt_text?: string
          created_at?: string
          file_size?: number
          filename?: string
          folder?: string
          id?: string
          mime_type?: string
          path?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      nav_links: {
        Row: {
          created_at: string
          group_key: string
          href: string
          id: string
          is_external: boolean
          is_visible: boolean
          label: string
          sort_order: number
          target: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          group_key: string
          href: string
          id?: string
          is_external?: boolean
          is_visible?: boolean
          label: string
          sort_order?: number
          target?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          group_key?: string
          href?: string
          id?: string
          is_external?: boolean
          is_visible?: boolean
          label?: string
          sort_order?: number
          target?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          line_total: number
          order_id: string
          price: number
          product_id: string
          product_name: string
          product_sku: string
          quantity: number
        }
        Insert: {
          id?: string
          line_total: number
          order_id: string
          price: number
          product_id: string
          product_name: string
          product_sku?: string
          quantity: number
        }
        Update: {
          id?: string
          line_total?: number
          order_id?: string
          price?: number
          product_id?: string
          product_name?: string
          product_sku?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_logs: {
        Row: {
          created_at: string | null
          id: string
          note: string | null
          order_id: string
          status: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          note?: string | null
          order_id: string
          status: string
        }
        Update: {
          created_at?: string | null
          id?: string
          note?: string | null
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          abandoned_at: string | null
          coupon_code: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string
          customer_notes: string | null
          customer_phone: string
          discount_amount: number | null
          id: string
          item_count: number
          order_number: string
          paid_at: string | null
          payment_amount: number | null
          payment_mode: string | null
          payment_provider: string | null
          payment_session_id: string | null
          payment_status: string
          reminder_sent_at: string | null
          server_total: number | null
          status: string
          stripe_payment_intent_id: string | null
          total: number
          updated_at: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          abandoned_at?: string | null
          coupon_code?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name: string
          customer_notes?: string | null
          customer_phone: string
          discount_amount?: number | null
          id?: string
          item_count: number
          order_number: string
          paid_at?: string | null
          payment_amount?: number | null
          payment_mode?: string | null
          payment_provider?: string | null
          payment_session_id?: string | null
          payment_status?: string
          reminder_sent_at?: string | null
          server_total?: number | null
          status?: string
          stripe_payment_intent_id?: string | null
          total: number
          updated_at?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          abandoned_at?: string | null
          coupon_code?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_notes?: string | null
          customer_phone?: string
          discount_amount?: number | null
          id?: string
          item_count?: number
          order_number?: string
          paid_at?: string | null
          payment_amount?: number | null
          payment_mode?: string | null
          payment_provider?: string | null
          payment_session_id?: string | null
          payment_status?: string
          reminder_sent_at?: string | null
          server_total?: number | null
          status?: string
          stripe_payment_intent_id?: string | null
          total?: number
          updated_at?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number | null
          created_at: string | null
          currency: string | null
          event_type: string
          id: string
          idempotency_key: string
          order_id: string
          payment_session_id: string
          provider: string
          provider_tx_id: string | null
          raw_payload: Json | null
          status: string | null
        }
        Insert: {
          amount?: number | null
          created_at?: string | null
          currency?: string | null
          event_type: string
          id?: string
          idempotency_key: string
          order_id: string
          payment_session_id: string
          provider: string
          provider_tx_id?: string | null
          raw_payload?: Json | null
          status?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string | null
          currency?: string | null
          event_type?: string
          id?: string
          idempotency_key?: string
          order_id?: string
          payment_session_id?: string
          provider?: string
          provider_tx_id?: string | null
          raw_payload?: Json | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          alt: string
          created_at: string
          id: string
          product_id: string
          sort_order: number
          src: string
        }
        Insert: {
          alt?: string
          created_at?: string
          id?: string
          product_id: string
          sort_order?: number
          src: string
        }
        Update: {
          alt?: string
          created_at?: string
          id?: string
          product_id?: string
          sort_order?: number
          src?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_upsells: {
        Row: {
          id: string
          product_id: string
          sort_order: number | null
          upsell_product_id: string
        }
        Insert: {
          id?: string
          product_id: string
          sort_order?: number | null
          upsell_product_id: string
        }
        Update: {
          id?: string
          product_id?: string
          sort_order?: number | null
          upsell_product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_upsells_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_upsells_upsell_product_id_fkey"
            columns: ["upsell_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_vehicle_compatibility: {
        Row: {
          id: string
          make_id: string
          model_id: string
          product_id: string
          year_from: number
          year_to: number
        }
        Insert: {
          id?: string
          make_id: string
          model_id: string
          product_id: string
          year_from: number
          year_to: number
        }
        Update: {
          id?: string
          make_id?: string
          model_id?: string
          product_id?: string
          year_from?: number
          year_to?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_vehicle_compatibility_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_vehicle_compatibility_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_vehicle_compatibility_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category_id: string
          created_at: string
          delivery_days: string
          full_description: string
          id: string
          is_best_seller: boolean
          is_deleted: boolean
          is_new: boolean
          is_visible: boolean
          name: string
          price: number
          purchases_this_month: number
          rating: number
          requires_installation: boolean
          review_count: number
          sale_price: number | null
          seo_description: string | null
          seo_title: string | null
          short_description: string
          sku: string
          slug: string
          sort_order: number
          stock: number
          tags: string[]
          updated_at: string
        }
        Insert: {
          brand?: string | null
          category_id: string
          created_at?: string
          delivery_days?: string
          full_description?: string
          id?: string
          is_best_seller?: boolean
          is_deleted?: boolean
          is_new?: boolean
          is_visible?: boolean
          name: string
          price: number
          purchases_this_month?: number
          rating?: number
          requires_installation?: boolean
          review_count?: number
          sale_price?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string
          sku: string
          slug: string
          sort_order?: number
          stock?: number
          tags?: string[]
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category_id?: string
          created_at?: string
          delivery_days?: string
          full_description?: string
          id?: string
          is_best_seller?: boolean
          is_deleted?: boolean
          is_new?: boolean
          is_visible?: boolean
          name?: string
          price?: number
          purchases_this_month?: number
          rating?: number
          requires_installation?: boolean
          review_count?: number
          sale_price?: number | null
          seo_description?: string | null
          seo_title?: string | null
          short_description?: string
          sku?: string
          slug?: string
          sort_order?: number
          stock?: number
          tags?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string
          date: string
          id: string
          is_approved: boolean
          name: string
          product_id: string
          rating: number
          text: string
          updated_at: string
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          is_approved?: boolean
          name: string
          product_id: string
          rating: number
          text: string
          updated_at?: string
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          is_approved?: boolean
          name?: string
          product_id?: string
          rating?: number
          text?: string
          updated_at?: string
          vehicle_make?: string
          vehicle_model?: string
          vehicle_year?: number
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          data: Json
          id: string
          updated_at: string
        }
        Insert: {
          data?: Json
          id?: string
          updated_at?: string
        }
        Update: {
          data?: Json
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      static_pages: {
        Row: {
          content: Json
          created_at: string
          id: string
          is_published: boolean
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: Json
          created_at?: string
          id?: string
          is_published?: boolean
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title?: string
          updated_at?: string
        }
        Update: {
          content?: Json
          created_at?: string
          id?: string
          is_published?: boolean
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      stock_reservations: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          order_id: string
          product_id: string
          quantity: number
          resolved_at: string | null
          status: string
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          order_id: string
          product_id: string
          quantity: number
          resolved_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_reservations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          avatar_path: string | null
          created_at: string
          id: string
          is_approved: boolean
          is_deleted: boolean
          name: string
          rating: number
          service: string
          sort_order: number
          text: string
          updated_at: string
          vehicle_image_path: string | null
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
        }
        Insert: {
          avatar_path?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          is_deleted?: boolean
          name: string
          rating: number
          service: string
          sort_order?: number
          text: string
          updated_at?: string
          vehicle_image_path?: string | null
          vehicle_make: string
          vehicle_model: string
          vehicle_year: number
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          is_deleted?: boolean
          name?: string
          rating?: number
          service?: string
          sort_order?: number
          text?: string
          updated_at?: string
          vehicle_image_path?: string | null
          vehicle_make?: string
          vehicle_model?: string
          vehicle_year?: number
        }
        Relationships: []
      }
      vehicle_makes: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      vehicle_models: {
        Row: {
          created_at: string
          id: string
          make_id: string
          name: string
          updated_at: string
          year_from: number
          year_to: number
        }
        Insert: {
          created_at?: string
          id?: string
          make_id: string
          name: string
          updated_at?: string
          year_from: number
          year_to: number
        }
        Update: {
          created_at?: string
          id?: string
          make_id?: string
          name?: string
          updated_at?: string
          year_from?: number
          year_to?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_models_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_cancel_expired_orders: { Args: never; Returns: number }
      available_stock: { Args: { p_product_id: string }; Returns: number }
      generate_order_number: { Args: never; Returns: string }
      increment_coupon_usage: {
        Args: { coupon_code_input: string }
        Returns: undefined
      }
      is_admin: { Args: never; Returns: boolean }
      mark_abandoned_orders: {
        Args: never
        Returns: {
          customer_email: string
          order_id: string
          order_number: string
        }[]
      }
      release_expired_reservations: { Args: never; Returns: number }
      upsert_customer: {
        Args: {
          p_email: string
          p_name: string
          p_order_total: number
          p_phone: string
        }
        Returns: undefined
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
