export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    tables: {
      collections: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          display_order: number;
          is_featured: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          display_order?: number;
          is_featured?: boolean;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          collection_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          price: number;
          compare_at_price: number | null;
          images: string[];
          primary_image: string | null;
          fabric_options: string[];
          color_options: string[];
          available_sizes: string[];
          tailoring_duration_days: number;
          care_instructions: string | null;
          featured: boolean;
          active: boolean;
          occasion: string | null;
          designer_notes: string | null;
          status: 'draft' | 'published' | 'hidden';
          hall_of_masterpieces: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          collection_id?: string | null;
          name: string;
          slug: string;
          description?: string | null;
          price: number;
          compare_at_price?: number | null;
          images?: string[];
          primary_image?: string | null;
          fabric_options?: string[];
          color_options?: string[];
          available_sizes?: string[];
          tailoring_duration_days?: number;
          care_instructions?: string | null;
          featured?: boolean;
          active?: boolean;
          occasion?: string | null;
          designer_notes?: string | null;
          status?: 'draft' | 'published' | 'hidden';
          hall_of_masterpieces?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          alt_text: string | null;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          alt_text?: string | null;
          display_order?: number;
          created_at?: string;
        };
      };
      fabrics: {
        Row: {
          id: string;
          name: string;
          slug: string;
          category: string;
          description: string | null;
          image_url: string | null;
          properties: Json;
          care_tips: string | null;
          price_modifier: number;
          recommended_use: string | null;
          luxury_rating: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          category: string;
          description?: string | null;
          image_url?: string | null;
          properties?: Json;
          care_tips?: string | null;
          price_modifier?: number;
          recommended_use?: string | null;
          luxury_rating?: number | null;
          created_at?: string;
        };
      };
      portfolio_items: {
        Row: {
          id: string;
          title: string;
          category: string;
          description: string | null;
          images: string[];
          primary_image: string | null;
          client_name: string | null;
          occasion: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          description?: string | null;
          images?: string[];
          primary_image?: string | null;
          client_name?: string | null;
          occasion?: string | null;
          created_at?: string;
        };
      };
      testimonials: {
        Row: {
          id: string;
          client_name: string;
          client_title: string | null;
          content: string;
          rating: number | null;
          image_url: string | null;
          featured: boolean;
          status: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_name: string;
          client_title?: string | null;
          content: string;
          rating?: number | null;
          image_url?: string | null;
          featured?: boolean;
          status?: string | null;
          created_at?: string;
        };
      };
      user_measurements: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          chest: number | null;
          waist: number | null;
          hips: number | null;
          shoulder_width: number | null;
          arm_length: number | null;
          inseam: number | null;
          neck: number | null;
          bust: number | null;
          back_width: number | null;
          jacket_length: number | null;
          trouser_waist: number | null;
          thigh: number | null;
          knee: number | null;
          ankle: number | null;
          notes: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          chest?: number | null;
          waist?: number | null;
          hips?: number | null;
          shoulder_width?: number | null;
          arm_length?: number | null;
          inseam?: number | null;
          neck?: number | null;
          bust?: number | null;
          back_width?: number | null;
          jacket_length?: number | null;
          trouser_waist?: number | null;
          thigh?: number | null;
          knee?: number | null;
          ankle?: number | null;
          notes?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          user_id: string;
          appointment_type: string;
          scheduled_date: string;
          scheduled_time: string;
          duration_minutes: number;
          notes: string | null;
          status: string;
          name: string;
          email: string;
          phone: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          appointment_type: string;
          scheduled_date: string;
          scheduled_time: string;
          duration_minutes?: number;
          notes?: string | null;
          status?: string;
          name: string;
          email: string;
          phone?: string | null;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string | null;
          order_number: string;
          customer_name: string;
          customer_email: string;
          customer_phone: string | null;
          shipping_address: Json;
          subtotal: number;
          tax: number;
          shipping_cost: number;
          total: number;
          status: string;
          notes: string | null;
          measurement_id: string | null;
          estimated_completion_date: string | null;
          tailor_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          order_number: string;
          customer_name: string;
          customer_email: string;
          customer_phone?: string | null;
          shipping_address?: Json;
          subtotal: number;
          tax?: number;
          shipping_cost?: number;
          total: number;
          status?: string;
          notes?: string | null;
          measurement_id?: string | null;
          estimated_completion_date?: string | null;
          tailor_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          fabric: string | null;
          color: string | null;
          size: string | null;
          custom_options: Json;
          quantity: number;
          unit_price: number;
          total_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_name: string;
          fabric?: string | null;
          color?: string | null;
          size?: string | null;
          custom_options?: Json;
          quantity: number;
          unit_price: number;
          total_price: number;
          created_at?: string;
        };
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string | null;
          fabric: string | null;
          color: string | null;
          size: string | null;
          quantity: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          product_id?: string | null;
          fabric?: string | null;
          color?: string | null;
          size?: string | null;
          quantity?: number;
          created_at?: string;
        };
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          product_id: string;
          created_at?: string;
        };
      };
      contact_submissions: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          subject: string | null;
          message: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          phone?: string | null;
          subject?: string | null;
          message: string;
          status?: string;
          created_at?: string;
        };
      };
    };
  };
}
