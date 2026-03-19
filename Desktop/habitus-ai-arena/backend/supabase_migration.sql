-- Habitus AI — Supabase Database Migration
-- Run this in Supabase Dashboard → SQL Editor → New Query

-- 1. Profiles table (auto-created on sign-up)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'retailer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Untitled Room',
  width_cm INTEGER DEFAULT 400,
  depth_cm INTEGER DEFAULT 350,
  ceiling_cm INTEGER DEFAULT 270,
  thumbnail_url TEXT,
  analysis JSONB DEFAULT '{}',
  session_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Products table (furniture catalog)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL,
  image_url TEXT,
  category TEXT,
  dimensions JSONB DEFAULT '{}',
  retailer_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Purchases table
CREATE TABLE IF NOT EXISTS public.purchases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_ids TEXT[] DEFAULT '{}',
  session_id TEXT,
  amount_inr INTEGER,
  status TEXT DEFAULT 'pending',
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can read own rooms" ON public.rooms FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own rooms" ON public.rooms FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Anyone can read products" ON public.products FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can read own purchases" ON public.purchases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own purchases" ON public.purchases FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 7. Auto-create profile on sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    'https://api.dicebear.com/7.x/initials/svg?seed=' || split_part(NEW.email, '@', 1)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. Seed sample products
INSERT INTO public.products (name, description, price, image_url, category, dimensions) VALUES
  ('Velvet Sofa', '3-seater modern velvet sofa', 24500, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=75', 'sofa', '{"width": 220, "depth": 90, "height": 85}'),
  ('Oak Coffee Table', 'Solid oak coffee table with storage', 8900, 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&q=75', 'table', '{"width": 120, "depth": 60, "height": 45}'),
  ('Floor Lamp', 'Minimalist arc floor lamp', 4200, 'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&q=75', 'lighting', '{"width": 40, "depth": 40, "height": 180}'),
  ('Accent Chair', 'Mid-century accent chair', 12800, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=75', 'chair', '{"width": 75, "depth": 80, "height": 85}'),
  ('Bookshelf', 'Industrial open bookshelf', 7600, 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=400&q=75', 'storage', '{"width": 80, "depth": 35, "height": 200}'),
  ('Area Rug', 'Hand-woven geometric rug', 5400, 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=400&q=75', 'decor', '{"width": 200, "depth": 300, "height": 2}'),
  ('Wall Art Set', 'Set of 3 abstract framed prints', 3200, 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400&q=75', 'decor', '{"width": 45, "depth": 3, "height": 60}'),
  ('Side Table', 'Marble top side table', 6100, 'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&q=75', 'table', '{"width": 50, "depth": 50, "height": 55}');
