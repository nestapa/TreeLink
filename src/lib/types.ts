export interface ThemeConfig {
  background_type: 'color' | 'gradient' | 'image';
  background_value: string; // solid color (e.g. #0f172a), CSS gradient, or image URL
  font_family:
    | 'Inter'
    | 'Poppins'
    | 'Outfit'
    | 'JetBrains Mono'
    | 'Plus Jakarta Sans'
    | 'Montserrat'
    | 'Playfair Display'
    | 'Caveat'
    | 'Quicksand'
    | 'Lora';
  button_bg: string;
  button_text: string;
  button_style: 'rounded-none' | 'rounded-md' | 'rounded-xl' | 'rounded-full';
  button_border: string; // CSS border / shadow styling
  text_color: string;
  accent_color: string;
  inherit_theme?: boolean;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Page {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  description: string | null;
  theme: ThemeConfig;
  created_at: string;
  updated_at: string;
}

export interface LinkItem {
  id: string;
  page_id: string;
  title: string;
  type: 'url' | 'page' | 'whatsapp' | 'social' | 'music';
  url: string | null;
  child_page_id: string | null;
  image_url: string | null;
  position: number;
  is_active: boolean;
  clicks: number;
  is_autoplay?: boolean;
  created_at: string;
  updated_at: string;
}
