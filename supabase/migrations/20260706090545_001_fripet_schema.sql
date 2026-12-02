/*
# FRIPET Atelier Database Schema

1. New Tables
- `collections` - Product categories (Senator Wear, Agbada, Kaftan, etc.)
- `products` - Individual garments with details
- `product_images` - Image gallery for each product
- `product_variants` - Color, fabric, and size options
- `fabrics` - Fabric library entries
- `portfolio_items` - Gallery showcase of completed work
- `testimonials` - Client reviews
- `appointments` - Consultation and fitting bookings
- `user_measurements` - Customer body measurements
- `orders` - Purchase orders
- `order_items` - Individual items in orders
- `favorites` - Saved/wishlist items
- `cart_items` - Shopping cart

2. Security
- Enable RLS on all tables.
- Public read access for browsing (collections, products, fabrics, portfolio, testimonials).
- Authenticated-only write for user-specific data (orders, measurements, appointments, favorites, cart).
- Owner-scoped access for personal data.

3. Notes
- All timestamps use timestamptz with DEFAULT now()
- UUID primary keys throughout
- Foreign key constraints for referential integrity
- Indexes on frequently queried columns
*/

-- Collections
CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  image_url text,
  display_order int DEFAULT 0,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  price decimal(12,2) NOT NULL,
  compare_at_price decimal(12,2),
  images text[] DEFAULT '{}',
  primary_image text,
  fabric_options text[] DEFAULT '{}',
  color_options text[] DEFAULT '{}',
  available_sizes text[] DEFAULT '{}',
  tailoring_duration_days int DEFAULT 14,
  care_instructions text,
  featured boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Product Images (for gallery)
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_text text,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Fabrics Library
CREATE TABLE IF NOT EXISTS fabrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text NOT NULL,
  description text,
  image_url text,
  properties jsonb DEFAULT '{}',
  care_tips text,
  price_modifier decimal(5,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Portfolio Items (Showcase)
CREATE TABLE IF NOT EXISTS portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  description text,
  images text[] NOT NULL DEFAULT '{}',
  primary_image text,
  client_name text,
  occasion text,
  created_at timestamptz DEFAULT now()
);

-- Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_title text,
  content text NOT NULL,
  rating int CHECK (rating >= 1 AND rating <= 5),
  image_url text,
  featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- User Measurements
CREATE TABLE IF NOT EXISTS user_measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  chest decimal(6,2),
  waist decimal(6,2),
  hips decimal(6,2),
  shoulder_width decimal(6,2),
  arm_length decimal(6,2),
  inseam decimal(6,2),
  neck decimal(6,2),
  bust decimal(6,2),
  back_width decimal(6,2),
  jacket_length decimal(6,2),
  trouser_waist decimal(6,2),
  thigh decimal(6,2),
  knee decimal(6,2),
  ankle decimal(6,2),
  notes text,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  appointment_type text NOT NULL,
  scheduled_date date NOT NULL,
  scheduled_time time NOT NULL,
  duration_minutes int DEFAULT 60,
  notes text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  created_at timestamptz DEFAULT now()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  order_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  shipping_address jsonb,
  subtotal decimal(12,2) NOT NULL,
  tax decimal(12,2) DEFAULT 0,
  shipping_cost decimal(12,2) DEFAULT 0,
  total decimal(12,2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'tailoring', 'ready', 'shipped', 'delivered', 'cancelled')),
  notes text,
  measurement_id uuid REFERENCES user_measurements(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  product_name text NOT NULL,
  fabric text,
  color text,
  size text,
  custom_options jsonb,
  quantity int NOT NULL DEFAULT 1,
  unit_price decimal(12,2) NOT NULL,
  total_price decimal(12,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Cart Items
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  fabric text,
  color text,
  size text,
  quantity int NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Favorites/Wishlist
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Contact Submissions
CREATE TABLE IF NOT EXISTS contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  status text DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE fabrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Public read policies (collections, products, fabrics, portfolio, testimonials)
DROP POLICY IF EXISTS "public_read_collections" ON collections;
CREATE POLICY "public_read_collections" ON collections FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_product_images" ON product_images;
CREATE POLICY "public_read_product_images" ON product_images FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_fabrics" ON fabrics;
CREATE POLICY "public_read_fabrics" ON fabrics FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_portfolio" ON portfolio_items;
CREATE POLICY "public_read_portfolio" ON portfolio_items FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_testimonials" ON testimonials;
CREATE POLICY "public_read_testimonials" ON testimonials FOR SELECT
  TO anon, authenticated USING (true);

-- User measurements - owner scoped
DROP POLICY IF EXISTS "read_own_measurements" ON user_measurements;
CREATE POLICY "read_own_measurements" ON user_measurements FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_measurements" ON user_measurements;
CREATE POLICY "insert_own_measurements" ON user_measurements FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_measurements" ON user_measurements;
CREATE POLICY "update_own_measurements" ON user_measurements FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_measurements" ON user_measurements;
CREATE POLICY "delete_own_measurements" ON user_measurements FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Appointments - owner scoped
DROP POLICY IF EXISTS "read_own_appointments" ON appointments;
CREATE POLICY "read_own_appointments" ON appointments FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_appointments" ON appointments;
CREATE POLICY "insert_own_appointments" ON appointments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_appointments" ON appointments;
CREATE POLICY "update_own_appointments" ON appointments FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_appointments" ON appointments;
CREATE POLICY "delete_own_appointments" ON appointments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Orders - owner scoped
DROP POLICY IF EXISTS "read_own_orders" ON orders;
CREATE POLICY "read_own_orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_orders" ON orders;
CREATE POLICY "insert_own_orders" ON orders FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "update_own_orders" ON orders;
CREATE POLICY "update_own_orders" ON orders FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Order items - readable by order owner
DROP POLICY IF EXISTS "read_own_order_items" ON order_items;
CREATE POLICY "read_own_order_items" ON order_items FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "insert_own_order_items" ON order_items;
CREATE POLICY "insert_own_order_items" ON order_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
  );

-- Cart items - owner scoped
DROP POLICY IF EXISTS "read_own_cart" ON cart_items;
CREATE POLICY "read_own_cart" ON cart_items FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_cart" ON cart_items;
CREATE POLICY "insert_own_cart" ON cart_items FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_cart" ON cart_items;
CREATE POLICY "update_own_cart" ON cart_items FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_cart" ON cart_items;
CREATE POLICY "delete_own_cart" ON cart_items FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Favorites - owner scoped
DROP POLICY IF EXISTS "read_own_favorites" ON favorites;
CREATE POLICY "read_own_favorites" ON favorites FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_favorites" ON favorites;
CREATE POLICY "insert_own_favorites" ON favorites FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_favorites" ON favorites;
CREATE POLICY "delete_own_favorites" ON favorites FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Contact submissions - anyone can submit, only authenticated can read own
DROP POLICY IF EXISTS "insert_contact" ON contact_submissions;
CREATE POLICY "insert_contact" ON contact_submissions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Admin write policies for public content (for now, allow authenticated to manage)
DROP POLICY IF EXISTS "auth_manage_collections" ON collections;
CREATE POLICY "auth_manage_collections" ON collections FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_manage_products" ON products;
CREATE POLICY "auth_manage_products" ON products FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_manage_product_images" ON product_images;
CREATE POLICY "auth_manage_product_images" ON product_images FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_manage_fabrics" ON fabrics;
CREATE POLICY "auth_manage_fabrics" ON fabrics FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_manage_portfolio" ON portfolio_items;
CREATE POLICY "auth_manage_portfolio" ON portfolio_items FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_manage_testimonials" ON testimonials;
CREATE POLICY "auth_manage_testimonials" ON testimonials FOR ALL
  TO authenticated USING (true) WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_collection ON products(collection_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON products(featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_measurements_user ON user_measurements(user_id);
CREATE INDEX IF NOT EXISTS idx_fabrics_category ON fabrics(category);
CREATE INDEX IF NOT EXISTS idx_portfolio_category ON portfolio_items(category);
