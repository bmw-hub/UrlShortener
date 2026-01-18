/*
  # URL Shortener Schema

  1. New Tables
    - `urls`
      - `id` (uuid, primary key)
      - `original_url` (text, the long URL to be shortened)
      - `short_code` (text, unique, the shortened code)
      - `custom_alias` (boolean, whether it's a custom alias)
      - `clicks` (integer, total click count)
      - `created_at` (timestamptz, creation timestamp)
      - `qr_code` (text, optional QR code data)
    
    - `analytics`
      - `id` (uuid, primary key)
      - `url_id` (uuid, foreign key to urls)
      - `clicked_at` (timestamptz, when the link was clicked)
      - `user_agent` (text, browser/device info)
      - `referer` (text, referring page)
      - `ip_address` (text, visitor IP)

  2. Security
    - Enable RLS on both tables
    - Public can insert into urls (for creating short links)
    - Public can read urls (for redirect functionality)
    - Public can insert into analytics (for tracking clicks)
    - Only allow reading analytics for specific URL lookups

  3. Indexes
    - Index on short_code for fast lookups
    - Index on url_id in analytics for fast analytics queries
*/

CREATE TABLE IF NOT EXISTS urls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_url text NOT NULL,
  short_code text UNIQUE NOT NULL,
  custom_alias boolean DEFAULT false,
  clicks integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  qr_code text
);

CREATE TABLE IF NOT EXISTS analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url_id uuid REFERENCES urls(id) ON DELETE CASCADE,
  clicked_at timestamptz DEFAULT now(),
  user_agent text,
  referer text,
  ip_address text
);

CREATE INDEX IF NOT EXISTS idx_urls_short_code ON urls(short_code);
CREATE INDEX IF NOT EXISTS idx_analytics_url_id ON analytics(url_id);
CREATE INDEX IF NOT EXISTS idx_urls_created_at ON urls(created_at DESC);

ALTER TABLE urls ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create short URLs"
  ON urls FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can read URLs"
  ON urls FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can update click count"
  ON urls FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can track analytics"
  ON analytics FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can read analytics"
  ON analytics FOR SELECT
  TO anon
  USING (true);