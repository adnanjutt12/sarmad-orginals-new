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
      categories: {
        Row: {
          id: number;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          slug?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: number;
          category_id: number;
          name: string;
          slug: string;
          description: string;
          price: number;
          compare_at_price: number | null;
          weight_or_volume: string;
          stock_quantity: number;
          image_url: string;
          benefits: string[];
          is_featured: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          category_id: number;
          name: string;
          slug: string;
          description?: string;
          price: number;
          compare_at_price?: number | null;
          weight_or_volume?: string;
          stock_quantity?: number;
          image_url?: string;
          benefits?: string[];
          is_featured?: boolean;
          created_at?: string;
        };
        Update: {
          id?: number;
          category_id?: number;
          name?: string;
          slug?: string;
          description?: string;
          price?: number;
          compare_at_price?: number | null;
          weight_or_volume?: string;
          stock_quantity?: number;
          image_url?: string;
          benefits?: string[];
          is_featured?: boolean;
          created_at?: string;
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
      orders: {
        Row: {
          id: number;
          order_number: string;
          customer_name: string;
          phone: string;
          whatsapp_phone: string | null;
          city: string;
          address: string;
          notes: string | null;
          subtotal: number;
          delivery_fee: number;
          total_amount: number;
          payment_method: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          order_number: string;
          customer_name: string;
          phone: string;
          whatsapp_phone?: string | null;
          city: string;
          address: string;
          notes?: string | null;
          subtotal: number;
          delivery_fee: number;
          total_amount: number;
          payment_method?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          order_number?: string;
          customer_name?: string;
          phone?: string;
          whatsapp_phone?: string | null;
          city?: string;
          address?: string;
          notes?: string | null;
          subtotal?: number;
          delivery_fee?: number;
          total_amount?: number;
          payment_method?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: number;
          order_id: number;
          product_id: number | null;
          product_name: string;
          quantity: number;
          unit_price: number;
        };
        Insert: {
          id?: number;
          order_id: number;
          product_id?: number | null;
          product_name: string;
          quantity: number;
          unit_price: number;
        };
        Update: {
          id?: number;
          order_id?: number;
          product_id?: number | null;
          product_name?: string;
          quantity?: number;
          unit_price?: number;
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
      admin_users: {
        Row: {
          user_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      place_cod_order: {
        Args: {
          p_customer_name: string;
          p_phone: string;
          p_whatsapp_phone: string | null;
          p_city: string;
          p_address: string;
          p_notes: string | null;
          p_items: Json;
        };
        Returns: Json;
      };
      track_cod_order: {
        Args: {
          p_order_number: string;
          p_phone: string;
        };
        Returns: Json;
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

export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type OrderWithItems = Order & { order_items: OrderItem[] };
