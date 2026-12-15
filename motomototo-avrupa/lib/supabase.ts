import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Ilan = {
  id: string;
  marka: string;
  model: string;
  yil: number;
  km: number;
  yakit: string;
  vites: string;
  sehir: string;
  fiyat: number;
  gorsel_url: string | null;
  etiket: string | null;
};
