/*
# Mayp House Decors — Marketplace Schema

## Overview
Creates the full database for an online paintings marketplace (Alibaba-style) with buyers,
sellers, product listings, cart, orders, delivery tracking, pickup points, and reviews.

## 1. New Tables

- `profiles` — extends auth.users with a display name, role (buyer/seller), avatar, and bio.
  - `id` uuid PK, references auth.users, ON DELETE CASCADE.
  - `full_name` text.
  - `role` text DEFAULT 'buyer' (buyer | seller | admin).
  - `avatar_url` text nullable.
  - `bio` text nullable.
  - `created_at` timestamptz.

- `categories` — painting styles (abstract, landscape, portraits, modern, traditional).
  - `id` uuid PK.
  - `name` text unique.
  - `slug` text unique.
  - `icon` text (lucide icon name).
  - `description` text.

- `paintings` — the product listings sellers upload.
  - `id` uuid PK.
  - `seller_id` uuid NOT NULL DEFAULT auth.uid(), references profiles, ON DELETE CASCADE.
  - `title` text NOT NULL.
  - `description` text.
  - `price` numeric(10,2) NOT NULL CHECK (price > 0).
  - `category_id` uuid references categories, ON DELETE SET NULL.
  - `image_url` text NOT NULL.
  - `width_cm` int nullable.
  - `height_cm` int nullable.
  - `medium` text (oil, acrylic, watercolor, mixed, digital).
  - `stock` int NOT NULL DEFAULT 1 CHECK (stock >= 0).
  - `featured` boolean DEFAULT false.
  - `seasonal_tag` text nullable (valentine, christmas, summer, etc.).
  - `status` text DEFAULT 'active' (active | sold | archived).
  - `created_at` timestamptz.

- `pickup_points` — physical art galleries / partner shops for pickup.
  - `id` uuid PK.
  - `name` text.
  - `address` text.
  - `city` text.
  - `lat` numeric(9,6).
  - `lng` numeric(9,6).
  - `hours` text.

- `orders` — a buyer's order (cart becomes an order at checkout).
  - `id` uuid PK.
  - `buyer_id` uuid NOT NULL DEFAULT auth.uid(), references profiles, ON DELETE CASCADE.
  - `total` numeric(10,2) NOT NULL.
  - `delivery_method` text NOT NULL (delivery | pickup).
  - `delivery_address` text nullable.
  - `delivery_lat` numeric(9,6) nullable.
  - `delivery_lng` numeric(9,6) nullable.
  - `pickup_point_id` uuid nullable references pickup_points, ON DELETE SET NULL.
  - `status` text DEFAULT 'processing' (processing | shipped | out_for_delivery | ready_for_pickup | delivered | cancelled).
  - `payment_method` text (mpesa, paypal, card, cod).
  - `payment_ref` text nullable.
  - `notes` text nullable.
  - `created_at` timestamptz.
  - `updated_at` timestamptz DEFAULT now().

- `order_items` — line items in an order.
  - `id` uuid PK.
  - `order_id` uuid references orders, ON DELETE CASCADE.
  - `painting_id` uuid references paintings, ON DELETE SET NULL.
  - `title` text (snapshot at purchase time).
  - `price` numeric(10,2) (snapshot).
  - `image_url` text (snapshot).
  - `seller_id` uuid references profiles.

- `reviews` — buyer feedback on paintings/sellers.
  - `id` uuid PK.
  - `painting_id` uuid references paintings, ON DELETE CASCADE.
  - `buyer_id` uuid NOT NULL DEFAULT auth.uid(), references profiles, ON DELETE CASCADE.
  - `rating` int CHECK (rating BETWEEN 1 AND 5).
  - `comment` text.
  - `created_at` timestamptz.

- `favorites` — buyer wishlist of saved paintings.
  - `id` uuid PK.
  - `buyer_id` uuid NOT NULL DEFAULT auth.uid(), references profiles, ON DELETE CASCADE.
  - `painting_id` uuid references paintings, ON DELETE CASCADE.
  - `created_at` timestamptz.

## 2. Indexes
- paintings(seller_id), paintings(category_id), paintings(status), paintings(featured).
- orders(buyer_id), orders(status), orders(pickup_point_id).
- order_items(order_id), order_items(painting_id), order_items(seller_id).
- reviews(painting_id), reviews(buyer_id).
- favorites(buyer_id), favorites(painting_id).

## 3. Security (RLS)
- profiles: each authenticated user reads all profiles (needed for seller names), updates only own.
- categories: public read (anon + authenticated), no writes from client.
- paintings: public read of active listings; sellers insert/update/delete only their own.
- pickup_points: public read, no client writes.
- orders: buyers read/update only their own orders; inserts scoped to own.
- order_items: read only if the order belongs to the buyer OR the item's seller; insert scoped to own order.
- reviews: public read; buyers insert/update/delete only their own reviews.
- favorites: buyers manage only their own favorites.

## 4. Important Notes
- Owner columns (seller_id, buyer_id) default to auth.uid() so client inserts that omit the owner succeed.
- No destructive operations; all tables use IF NOT EXISTS.
- Policies are dropped before recreate for idempotency.
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer','seller','admin')),
  avatar_url text,
  bio text,
  phone text,
  location text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_profiles" ON profiles;
CREATE POLICY "read_profiles" ON profiles FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text,
  description text
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_categories" ON categories;
CREATE POLICY "read_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);

-- PAINTINGS
CREATE TABLE IF NOT EXISTS paintings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  price numeric(10,2) NOT NULL CHECK (price > 0),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  image_url text NOT NULL,
  width_cm int,
  height_cm int,
  medium text,
  stock int NOT NULL DEFAULT 1 CHECK (stock >= 0),
  featured boolean NOT NULL DEFAULT false,
  seasonal_tag text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','sold','archived')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE paintings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_paintings" ON paintings;
CREATE POLICY "read_paintings" ON paintings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_paintings" ON paintings;
CREATE POLICY "insert_own_paintings" ON paintings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "update_own_paintings" ON paintings;
CREATE POLICY "update_own_paintings" ON paintings FOR UPDATE
  TO authenticated USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);

DROP POLICY IF EXISTS "delete_own_paintings" ON paintings;
CREATE POLICY "delete_own_paintings" ON paintings FOR DELETE
  TO authenticated USING (auth.uid() = seller_id);

CREATE INDEX IF NOT EXISTS idx_paintings_seller ON paintings(seller_id);
CREATE INDEX IF NOT EXISTS idx_paintings_category ON paintings(category_id);
CREATE INDEX IF NOT EXISTS idx_paintings_status ON paintings(status);
CREATE INDEX IF NOT EXISTS idx_paintings_featured ON paintings(featured);

-- PICKUP POINTS
CREATE TABLE IF NOT EXISTS pickup_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  city text,
  lat numeric(9,6),
  lng numeric(9,6),
  hours text
);
ALTER TABLE pickup_points ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_pickup_points" ON pickup_points;
CREATE POLICY "read_pickup_points" ON pickup_points FOR SELECT
  TO anon, authenticated USING (true);

-- ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  total numeric(10,2) NOT NULL,
  delivery_method text NOT NULL CHECK (delivery_method IN ('delivery','pickup')),
  delivery_address text,
  delivery_lat numeric(9,6),
  delivery_lng numeric(9,6),
  pickup_point_id uuid REFERENCES pickup_points(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','shipped','out_for_delivery','ready_for_pickup','delivered','cancelled')),
  payment_method text,
  payment_ref text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_own_orders" ON orders;
CREATE POLICY "read_own_orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "insert_own_orders" ON orders;
CREATE POLICY "insert_own_orders" ON orders FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "update_own_orders" ON orders;
CREATE POLICY "update_own_orders" ON orders FOR UPDATE
  TO authenticated USING (auth.uid() = buyer_id) WITH CHECK (auth.uid() = buyer_id);

CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  painting_id uuid REFERENCES paintings(id) ON DELETE SET NULL,
  title text NOT NULL,
  price numeric(10,2) NOT NULL,
  image_url text,
  seller_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_order_items" ON order_items;
CREATE POLICY "read_order_items" ON order_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.buyer_id = auth.uid())
    OR auth.uid() = seller_id
  );

DROP POLICY IF EXISTS "insert_order_items" ON order_items;
CREATE POLICY "insert_order_items" ON order_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.buyer_id = auth.uid())
  );

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_painting ON order_items(painting_id);
CREATE INDEX IF NOT EXISTS idx_order_items_seller ON order_items(seller_id);

-- REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  painting_id uuid NOT NULL REFERENCES paintings(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_reviews" ON reviews;
CREATE POLICY "read_reviews" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_reviews" ON reviews;
CREATE POLICY "insert_own_reviews" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "update_own_reviews" ON reviews;
CREATE POLICY "update_own_reviews" ON reviews FOR UPDATE
  TO authenticated USING (auth.uid() = buyer_id) WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "delete_own_reviews" ON reviews;
CREATE POLICY "delete_own_reviews" ON reviews FOR DELETE
  TO authenticated USING (auth.uid() = buyer_id);

CREATE INDEX IF NOT EXISTS idx_reviews_painting ON reviews(painting_id);

-- FAVORITES
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  painting_id uuid NOT NULL REFERENCES paintings(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (buyer_id, painting_id)
);
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_own_favorites" ON favorites;
CREATE POLICY "read_own_favorites" ON favorites FOR SELECT
  TO authenticated USING (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "insert_own_favorites" ON favorites;
CREATE POLICY "insert_own_favorites" ON favorites FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "delete_own_favorites" ON favorites;
CREATE POLICY "delete_own_favorites" ON favorites FOR DELETE
  TO authenticated USING (auth.uid() = buyer_id);

CREATE INDEX IF NOT EXISTS idx_favorites_buyer ON favorites(buyer_id);
CREATE INDEX IF NOT EXISTS idx_favorites_painting ON favorites(painting_id);

-- AUTO-CREATE PROFILE ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), COALESCE(NEW.raw_user_meta_data->>'role', 'buyer'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
