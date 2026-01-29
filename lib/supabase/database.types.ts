/**
 * Types générés automatiquement par Supabase CLI
 * Commande: npx supabase gen types typescript --project-id <project-id> > lib/supabase/database.types.ts
 *
 * Pour le moment, types manuels basés sur nos migrations
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      professions: {
        Row: {
          id: string;
          slug: string;
          name: string;
          category: string;
          description: string | null;
          icon: string | null;
          base_modules: string[];
          suggested_modules: string[];
          is_active: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          category: string;
          description?: string | null;
          icon?: string | null;
          base_modules?: string[];
          suggested_modules?: string[];
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          category?: string;
          description?: string | null;
          icon?: string | null;
          base_modules?: string[];
          suggested_modules?: string[];
          is_active?: boolean;
          display_order?: number;
          created_at?: string;
        };
      };
      modules: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          price_monthly: number;
          is_profession_specific: boolean;
          allowed_professions: string[] | null;
          is_premium: boolean;
          features: string[];
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          price_monthly?: number;
          is_profession_specific?: boolean;
          allowed_professions?: string[] | null;
          is_premium?: boolean;
          features?: string[];
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          price_monthly?: number;
          is_profession_specific?: boolean;
          allowed_professions?: string[] | null;
          is_premium?: boolean;
          features?: string[];
          is_active?: boolean;
          created_at?: string;
        };
      };
      tenants: {
        Row: {
          id: string;
          slug: string;
          name: string;
          profession_id: string;
          owner_id: string;
          logo_url: string | null;
          primary_color: string;
          secondary_color: string;
          email: string;
          phone: string | null;
          address: string | null;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          status: 'trial' | 'active' | 'suspended' | 'cancelled';
          trial_ends_at: string | null;
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          profession_id: string;
          owner_id: string;
          logo_url?: string | null;
          primary_color?: string;
          secondary_color?: string;
          email: string;
          phone?: string | null;
          address?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          status?: 'trial' | 'active' | 'suspended' | 'cancelled';
          trial_ends_at?: string | null;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          profession_id?: string;
          owner_id?: string;
          logo_url?: string | null;
          primary_color?: string;
          secondary_color?: string;
          email?: string;
          phone?: string | null;
          address?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          status?: 'trial' | 'active' | 'suspended' | 'cancelled';
          trial_ends_at?: string | null;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      tenant_modules: {
        Row: {
          id: string;
          tenant_id: string;
          module_id: string;
          stripe_subscription_item_id: string | null;
          is_active: boolean;
          activated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          module_id: string;
          stripe_subscription_item_id?: string | null;
          is_active?: boolean;
          activated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          module_id?: string;
          stripe_subscription_item_id?: string | null;
          is_active?: boolean;
          activated_at?: string;
        };
      };
      tenant_users: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string;
          role: 'owner' | 'admin' | 'staff';
          permissions: Json;
          invited_by: string | null;
          invited_at: string;
          accepted_at: string | null;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          user_id: string;
          role?: 'owner' | 'admin' | 'staff';
          permissions?: Json;
          invited_by?: string | null;
          invited_at?: string;
          accepted_at?: string | null;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          user_id?: string;
          role?: 'owner' | 'admin' | 'staff';
          permissions?: Json;
          invited_by?: string | null;
          invited_at?: string;
          accepted_at?: string | null;
        };
      };
      tenant_domains: {
        Row: {
          id: string;
          tenant_id: string;
          domain: string;
          is_verified: boolean;
          verified_at: string | null;
          verification_token: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          domain: string;
          is_verified?: boolean;
          verified_at?: string | null;
          verification_token?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          domain?: string;
          is_verified?: boolean;
          verified_at?: string | null;
          verification_token?: string | null;
          created_at?: string;
        };
      };
      clients: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          company: string | null;
          address: string | null;
          city: string | null;
          postal_code: string | null;
          country: string;
          notes: string | null;
          tags: string[];
          source: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          company?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          country?: string;
          notes?: string | null;
          tags?: string[];
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          company?: string | null;
          address?: string | null;
          city?: string | null;
          postal_code?: string | null;
          country?: string;
          notes?: string | null;
          tags?: string[];
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      appointments: {
        Row: {
          id: string;
          tenant_id: string;
          client_id: string | null;
          client_name: string;
          client_email: string;
          client_phone: string | null;
          date: string;
          start_time: string;
          end_time: string;
          service_type: string | null;
          message: string | null;
          status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          source: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          client_id?: string | null;
          client_name: string;
          client_email: string;
          client_phone?: string | null;
          date: string;
          start_time: string;
          end_time: string;
          service_type?: string | null;
          message?: string | null;
          status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          source?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string | null;
          client_name?: string;
          client_email?: string;
          client_phone?: string | null;
          date?: string;
          start_time?: string;
          end_time?: string;
          service_type?: string | null;
          message?: string | null;
          status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          source?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      photos: {
        Row: {
          id: string;
          tenant_id: string;
          url: string;
          alt: string | null;
          category: string | null;
          tags: string[];
          display_order: number;
          width: number | null;
          height: number | null;
          size_bytes: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          url: string;
          alt?: string | null;
          category?: string | null;
          tags?: string[];
          display_order?: number;
          width?: number | null;
          height?: number | null;
          size_bytes?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          url?: string;
          alt?: string | null;
          category?: string | null;
          tags?: string[];
          display_order?: number;
          width?: number | null;
          height?: number | null;
          size_bytes?: number | null;
          created_at?: string;
        };
      };
      testimonials: {
        Row: {
          id: string;
          tenant_id: string;
          client_id: string | null;
          author_name: string;
          author_email: string | null;
          author_company: string | null;
          author_photo_url: string | null;
          content: string;
          rating: number | null;
          status: 'pending' | 'approved' | 'rejected';
          moderated_at: string | null;
          moderated_by: string | null;
          is_featured: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          client_id?: string | null;
          author_name: string;
          author_email?: string | null;
          author_company?: string | null;
          author_photo_url?: string | null;
          content: string;
          rating?: number | null;
          status?: 'pending' | 'approved' | 'rejected';
          moderated_at?: string | null;
          moderated_by?: string | null;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string | null;
          author_name?: string;
          author_email?: string | null;
          author_company?: string | null;
          author_photo_url?: string | null;
          content?: string;
          rating?: number | null;
          status?: 'pending' | 'approved' | 'rejected';
          moderated_at?: string | null;
          moderated_by?: string | null;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
        };
      };
    };
    Functions: {
      tenant_has_module: {
        Args: {
          p_tenant_id: string;
          p_module_slug: string;
        };
        Returns: boolean;
      };
      get_user_tenant_id: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      is_tenant_member: {
        Args: {
          p_tenant_id: string;
        };
        Returns: boolean;
      };
      get_user_role_in_tenant: {
        Args: {
          p_tenant_id: string;
        };
        Returns: 'owner' | 'admin' | 'staff' | null;
      };
    };
    Enums: {
      tenant_status: 'trial' | 'active' | 'suspended' | 'cancelled';
      tenant_user_role: 'owner' | 'admin' | 'staff';
      appointment_status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
      testimonial_status: 'pending' | 'approved' | 'rejected';
    };
  };
};

// Types utilitaires
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
