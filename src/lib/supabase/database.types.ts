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
      profiles: {
        Row: {
          id: string;
          role: "student" | "merchant" | "admin";
          display_name: string;
          avatar_url: string | null;
          university_id: string | null;
          student_status:
            | "unverified"
            | "pending"
            | "verified"
            | "rejected";
          line_user_id: string | null;
          line_linked_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: "student" | "merchant" | "admin";
          display_name?: string;
          avatar_url?: string | null;
          university_id?: string | null;
          student_status?:
            | "unverified"
            | "pending"
            | "verified"
            | "rejected";
          line_user_id?: string | null;
          line_linked_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      offers: {
        Row: {
          id: string;
          merchant_id: string;
          category_id: string | null;
          slug: string;
          title: string;
          subtitle: string;
          description: string;
          discount_label: string;
          terms: string[];
          original_price: number | null;
          deal_price: number | null;
          starts_at: string;
          ends_at: string;
          stock_total: number;
          stock_remaining: number;
          claim_count: number;
          status:
            | "draft"
            | "pending"
            | "approved"
            | "rejected"
            | "published"
            | "expired"
            | "archived";
          is_popular: boolean;
          is_featured: boolean;
          cover_tone: string;
          created_at: string;
          updated_at: string;
        };
      };
      merchants: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          category_id: string | null;
          short_description: string;
          description: string;
          address: string;
          city: string;
          cover_tone: string;
          status: "pending" | "approved" | "rejected" | "suspended";
          featured: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name_zh: string;
          name_en: string;
          description_zh: string;
          sort_order: number;
          created_at: string;
        };
      };
      universities: {
        Row: {
          id: string;
          name_zh: string;
          name_en: string;
          city: string;
          is_active: boolean;
          created_at: string;
        };
      };
    };
    Functions: {
      claim_coupon: {
        Args: { p_offer_id: string };
        Returns: Database["public"]["Tables"]["offers"]["Row"];
      };
      redeem_coupon: {
        Args: { p_code: string };
        Returns: unknown;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      link_line_account: {
        Args: { p_line_user_id: string };
        Returns: undefined;
      };
      unlink_line_account: {
        Args: Record<string, never>;
        Returns: undefined;
      };
      notify_expiring_coupons: {
        Args: Record<string, never>;
        Returns: number;
      };
    };
  };
};
