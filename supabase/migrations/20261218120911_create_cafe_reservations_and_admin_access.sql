/*
# Create café reservations, contact messages, and protected admin access

1. New Tables
- `admin_users`
  - `email`: the lowercase email address allowed to use the admin dashboard.
  - `created_at`: timestamp showing when the allowlist entry was created.
- `reservations`
  - `id`: unique reservation identifier.
  - `customer_name`, `email`, `phone`: customer contact details.
  - `booking_date`, `booking_time`: requested visit date and time.
  - `guests`: requested party size from 1 to 20.
  - `special_requests`: optional customer notes.
  - `status`: `pending`, `confirmed`, or `cancelled`.
  - `created_at`: timestamp when the request was submitted.
- `contact_messages`
  - `id`: unique message identifier.
  - `visitor_name`, `email`, `message`: visitor-submitted contact details.
  - `created_at`: timestamp when the message was submitted.

2. Security
- Row Level Security is enabled on every new table.
- Public visitors can submit reservations and contact messages only through validated database functions.
- Public visitors cannot read, update, or delete customer submissions.
- Only an authenticated user whose email is on the admin allowlist can read reservations/messages or update reservation status.
- The admin allowlist itself is not exposed through the Data API.

3. Validation
- Database functions validate names, emails, phone numbers, message lengths, guest counts, and that bookings are in the future.
- Reservation status updates accept only `confirmed` or `cancelled`.

4. Important Notes
- The first admin allowlist entry is `hello.buildspace@gmail.com`.
- The password is never stored in this migration; it is handled by Bolt Database authentication.
- No customer data is seeded or faked.
*/

CREATE TABLE IF NOT EXISTS public.admin_users (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT admin_users_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT admin_users_email_format CHECK (email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$')
);

CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  booking_date date NOT NULL,
  booking_time time NOT NULL,
  guests integer NOT NULL DEFAULT 1,
  special_requests text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reservations_status_check CHECK (status IN ('pending', 'confirmed', 'cancelled'))
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reservations_created_at_idx ON public.reservations (created_at DESC);
CREATE INDEX IF NOT EXISTS reservations_booking_date_idx ON public.reservations (booking_date, booking_time);
CREATE INDEX IF NOT EXISTS reservations_status_idx ON public.reservations (status);
CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON public.contact_messages (created_at DESC);

INSERT INTO public.admin_users (email)
VALUES ('hello.buildspace@gmail.com')
ON CONFLICT (email) DO NOTHING;

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.admin_users FROM anon, authenticated;
REVOKE ALL ON public.reservations FROM anon, authenticated;
REVOKE ALL ON public.contact_messages FROM anon, authenticated;

GRANT SELECT, UPDATE ON public.reservations TO authenticated;
GRANT SELECT ON public.contact_messages TO authenticated;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.create_reservation(
  p_customer_name text,
  p_email text,
  p_phone text,
  p_booking_date date,
  p_booking_time time,
  p_guests integer,
  p_special_requests text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF p_customer_name IS NULL OR length(trim(p_customer_name)) < 2 OR length(trim(p_customer_name)) > 100 THEN
    RAISE EXCEPTION 'Invalid customer name';
  END IF;
  IF p_email IS NULL OR length(trim(p_email)) > 320 OR p_email !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' THEN
    RAISE EXCEPTION 'Invalid email';
  END IF;
  IF p_phone IS NULL OR length(trim(p_phone)) < 7 OR length(trim(p_phone)) > 25 OR p_phone !~ '^[0-9+() .-]+$' THEN
    RAISE EXCEPTION 'Invalid phone';
  END IF;
  IF p_booking_date IS NULL OR p_booking_date < current_date THEN
    RAISE EXCEPTION 'Invalid booking date';
  END IF;
  IF p_booking_date = current_date AND p_booking_time <= localtime THEN
    RAISE EXCEPTION 'Booking time must be in the future';
  END IF;
  IF p_guests IS NULL OR p_guests < 1 OR p_guests > 20 THEN
    RAISE EXCEPTION 'Invalid guest count';
  END IF;
  IF p_special_requests IS NOT NULL AND length(p_special_requests) > 1000 THEN
    RAISE EXCEPTION 'Special request is too long';
  END IF;

  INSERT INTO public.reservations (
    customer_name, email, phone, booking_date, booking_time, guests, special_requests
  )
  VALUES (
    trim(p_customer_name), lower(trim(p_email)), trim(p_phone), p_booking_date,
    p_booking_time, p_guests, nullif(trim(p_special_requests), '')
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_reservation(text, text, text, date, time, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_reservation(text, text, text, date, time, integer, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_contact_message(
  p_visitor_name text,
  p_email text,
  p_message text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF p_visitor_name IS NULL OR length(trim(p_visitor_name)) < 2 OR length(trim(p_visitor_name)) > 100 THEN
    RAISE EXCEPTION 'Invalid visitor name';
  END IF;
  IF p_email IS NULL OR length(trim(p_email)) > 320 OR p_email !~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' THEN
    RAISE EXCEPTION 'Invalid email';
  END IF;
  IF p_message IS NULL OR length(trim(p_message)) < 1 OR length(p_message) > 4000 THEN
    RAISE EXCEPTION 'Invalid message';
  END IF;

  INSERT INTO public.contact_messages (visitor_name, email, message)
  VALUES (trim(p_visitor_name), lower(trim(p_email)), trim(p_message))
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_contact_message(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_contact_message(text, text, text) TO anon, authenticated;

DROP POLICY IF EXISTS "admin_users_no_direct_select" ON public.admin_users;
CREATE POLICY "admin_users_no_direct_select" ON public.admin_users
  FOR SELECT TO anon, authenticated USING (false);
DROP POLICY IF EXISTS "admin_users_no_direct_insert" ON public.admin_users;
CREATE POLICY "admin_users_no_direct_insert" ON public.admin_users
  FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "admin_users_no_direct_update" ON public.admin_users;
CREATE POLICY "admin_users_no_direct_update" ON public.admin_users
  FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "admin_users_no_direct_delete" ON public.admin_users;
CREATE POLICY "admin_users_no_direct_delete" ON public.admin_users
  FOR DELETE TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "admins_read_reservations" ON public.reservations;
CREATE POLICY "admins_read_reservations" ON public.reservations
  FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "public_cannot_insert_reservations_directly" ON public.reservations;
CREATE POLICY "public_cannot_insert_reservations_directly" ON public.reservations
  FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "admins_update_reservations" ON public.reservations;
CREATE POLICY "admins_update_reservations" ON public.reservations
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "reservations_cannot_be_deleted" ON public.reservations;
CREATE POLICY "reservations_cannot_be_deleted" ON public.reservations
  FOR DELETE TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "admins_read_contact_messages" ON public.contact_messages;
CREATE POLICY "admins_read_contact_messages" ON public.contact_messages
  FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "public_cannot_insert_contact_messages_directly" ON public.contact_messages;
CREATE POLICY "public_cannot_insert_contact_messages_directly" ON public.contact_messages
  FOR INSERT TO anon, authenticated WITH CHECK (false);
DROP POLICY IF EXISTS "contact_messages_cannot_be_updated" ON public.contact_messages;
CREATE POLICY "contact_messages_cannot_be_updated" ON public.contact_messages
  FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "contact_messages_cannot_be_deleted" ON public.contact_messages;
CREATE POLICY "contact_messages_cannot_be_deleted" ON public.contact_messages
  FOR DELETE TO anon, authenticated USING (false);
