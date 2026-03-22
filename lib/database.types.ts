export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          customer_notes: string;
          status: string;
          total: number;
          item_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          customer_name: string;
          customer_phone: string;
          customer_notes?: string;
          status?: string;
          total: number;
          item_count: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          customer_name?: string;
          customer_phone?: string;
          customer_notes?: string;
          status?: string;
          total?: number;
          item_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_sku: string;
          price: number;
          quantity: number;
          line_total: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_sku?: string;
          price: number;
          quantity: number;
          line_total: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          product_name?: string;
          product_sku?: string;
          price?: number;
          quantity?: number;
          line_total?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      inventory_logs: {
        Row: {
          id: string;
          product_id: string;
          change: number;
          reason: string;
          reference_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          change: number;
          reason: string;
          reference_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          change?: number;
          reason?: string;
          reference_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_logs_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      admin_logs: {
        Row: {
          id: string;
          user_id: string;
          action: string;
          entity: string;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action: string;
          entity: string;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          action?: string;
          entity?: string;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          image_path: string;
          sort_order: number;
          is_visible: boolean;
          seo_title: string | null;
          seo_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string;
          image_path?: string;
          sort_order?: number;
          is_visible?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string;
          image_path?: string;
          sort_order?: number;
          is_visible?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      faqs: {
        Row: {
          id: string;
          question: string;
          answer: string;
          sort_order: number;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          answer: string;
          sort_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          question?: string;
          answer?: string;
          sort_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gallery_items: {
        Row: {
          id: string;
          type: string;
          title: string;
          description: string;
          image_path: string;
          before_image_path: string | null;
          after_image_path: string | null;
          before_label: string;
          after_label: string;
          sort_order: number;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type: string;
          title?: string;
          description?: string;
          image_path?: string;
          before_image_path?: string | null;
          after_image_path?: string | null;
          before_label?: string;
          after_label?: string;
          sort_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          type?: string;
          title?: string;
          description?: string;
          image_path?: string;
          before_image_path?: string | null;
          after_image_path?: string | null;
          before_label?: string;
          after_label?: string;
          sort_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      homepage_sections: {
        Row: {
          id: string;
          key: string;
          title: string;
          content: Json;
          draft_content: Json | null;
          is_published: boolean;
          is_visible: boolean;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          title?: string;
          content?: Json;
          draft_content?: Json | null;
          is_published?: boolean;
          is_visible?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          title?: string;
          content?: Json;
          draft_content?: Json | null;
          is_published?: boolean;
          is_visible?: boolean;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      nav_links: {
        Row: {
          id: string;
          group_key: string;
          label: string;
          href: string;
          is_external: boolean;
          target: string;
          sort_order: number;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          group_key: string;
          label: string;
          href: string;
          is_external?: boolean;
          target?: string;
          sort_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          group_key?: string;
          label?: string;
          href?: string;
          is_external?: boolean;
          target?: string;
          sort_order?: number;
          is_visible?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          src: string;
          alt: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          src: string;
          alt?: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          src?: string;
          alt?: string;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_vehicle_compatibility: {
        Row: {
          id: string;
          product_id: string;
          make_id: string;
          model_id: string;
          year_from: number;
          year_to: number;
        };
        Insert: {
          id?: string;
          product_id: string;
          make_id: string;
          model_id: string;
          year_from: number;
          year_to: number;
        };
        Update: {
          id?: string;
          product_id?: string;
          make_id?: string;
          model_id?: string;
          year_from?: number;
          year_to?: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_vehicle_compatibility_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_vehicle_compatibility_make_id_fkey";
            columns: ["make_id"];
            isOneToOne: false;
            referencedRelation: "vehicle_makes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "product_vehicle_compatibility_model_id_fkey";
            columns: ["model_id"];
            isOneToOne: false;
            referencedRelation: "vehicle_models";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string;
          short_description: string;
          full_description: string;
          price: number;
          sale_price: number | null;
          stock: number;
          category_id: string;
          brand: string | null;
          requires_installation: boolean;
          delivery_days: string;
          sku: string;
          tags: string[];
          is_best_seller: boolean;
          is_new: boolean;
          is_visible: boolean;
          rating: number;
          review_count: number;
          purchases_this_month: number;
          seo_title: string | null;
          seo_description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          short_description?: string;
          full_description?: string;
          price: number;
          sale_price?: number | null;
          stock?: number;
          category_id: string;
          brand?: string | null;
          requires_installation?: boolean;
          delivery_days?: string;
          sku: string;
          tags?: string[];
          is_best_seller?: boolean;
          is_new?: boolean;
          is_visible?: boolean;
          rating?: number;
          review_count?: number;
          purchases_this_month?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          short_description?: string;
          full_description?: string;
          price?: number;
          sale_price?: number | null;
          stock?: number;
          category_id?: string;
          brand?: string | null;
          requires_installation?: boolean;
          delivery_days?: string;
          sku?: string;
          tags?: string[];
          is_best_seller?: boolean;
          is_new?: boolean;
          is_visible?: boolean;
          rating?: number;
          review_count?: number;
          purchases_this_month?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          name: string;
          vehicle_make: string;
          vehicle_model: string;
          vehicle_year: number;
          rating: number;
          text: string;
          is_approved: boolean;
          date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          name: string;
          vehicle_make: string;
          vehicle_model: string;
          vehicle_year: number;
          rating: number;
          text: string;
          is_approved?: boolean;
          date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          name?: string;
          vehicle_make?: string;
          vehicle_model?: string;
          vehicle_year?: number;
          rating?: number;
          text?: string;
          is_approved?: boolean;
          date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      site_settings: {
        Row: {
          id: string;
          data: Json;
          updated_at: string;
        };
        Insert: {
          id: string;
          data?: Json;
          updated_at?: string;
        };
        Update: {
          id?: string;
          data?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      static_pages: {
        Row: {
          id: string;
          slug: string;
          title: string;
          content: Json;
          seo_title: string | null;
          seo_description: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title?: string;
          content?: Json;
          seo_title?: string | null;
          seo_description?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          content?: Json;
          seo_title?: string | null;
          seo_description?: string | null;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          id: string;
          name: string;
          avatar_path: string | null;
          vehicle_image_path: string | null;
          vehicle_make: string;
          vehicle_model: string;
          vehicle_year: number;
          service: string;
          rating: number;
          text: string;
          is_approved: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          avatar_path?: string | null;
          vehicle_image_path?: string | null;
          vehicle_make: string;
          vehicle_model: string;
          vehicle_year: number;
          service: string;
          rating: number;
          text: string;
          is_approved?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          avatar_path?: string | null;
          vehicle_image_path?: string | null;
          vehicle_make?: string;
          vehicle_model?: string;
          vehicle_year?: number;
          service?: string;
          rating?: number;
          text?: string;
          is_approved?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicle_makes: {
        Row: {
          id: string;
          name: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicle_models: {
        Row: {
          id: string;
          make_id: string;
          name: string;
          year_from: number;
          year_to: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          make_id: string;
          name: string;
          year_from: number;
          year_to: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          make_id?: string;
          name?: string;
          year_from?: number;
          year_to?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vehicle_models_make_id_fkey";
            columns: ["make_id"];
            isOneToOne: false;
            referencedRelation: "vehicle_makes";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      generate_order_number: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
