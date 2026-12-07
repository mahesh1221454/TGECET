-- Supabase public schema recreated exactly from the supplied DDL.
-- This is structure only; it contains no table records or storage files.
-- The provided DDL did not include RLS policies, triggers, functions or additional indexes.
BEGIN;

CREATE TABLE public.fee_payments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  payment_reference_id text NOT NULL UNIQUE,
  qualifying_exam text NOT NULL,
  hall_ticket_no text NOT NULL,
  branch_diploma text,
  branch_entrance text,
  passing_year text,
  candidate_name text NOT NULL,
  date_of_birth text NOT NULL,
  mobile_number text NOT NULL,
  alternate_mobile text,
  email text NOT NULL,
  category text NOT NULL,
  ph_status text NOT NULL,
  payment_mode text NOT NULL,
  payment_status text DEFAULT 'PAID'::text,
  created_at timestamp without time zone DEFAULT now(),
  base_fee integer,
  late_fee integer,
  ph_discount integer,
  total_amount integer,
  order_no text,
  order_id text,
  atrn_no text,
  CONSTRAINT fee_payments_pkey PRIMARY KEY (id)
);

CREATE TABLE public.applications (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  registration_number text NOT NULL UNIQUE,
  payment_reference_id text NOT NULL UNIQUE,
  hall_ticket_no text NOT NULL,
  mobile_number text NOT NULL,
  date_of_birth text NOT NULL,
  candidate_name text,
  father_name text,
  mother_name text,
  gender text,
  email text,
  alternate_mobile text,
  category text,
  ph_status text,
  local_area text,
  branch_diploma text,
  branch_entrance text,
  passing_year text,
  marks_percentage text,
  address text,
  district text,
  state text,
  pincode text,
  permanent_address text,
  permanent_district text,
  permanent_state text,
  permanent_pincode text,
  photo_url text,
  signature_url text,
  created_at timestamp without time zone DEFAULT now(),
  employer_name_address text,
  employment_designation text,
  CONSTRAINT applications_pkey PRIMARY KEY (id)
);

CREATE TABLE public.hall_tickets (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  registration_number text UNIQUE,
  hall_ticket_no text UNIQUE,
  payment_reference_id text,
  candidate_name text,
  mobile_number text,
  date_of_birth text,
  category text,
  gender text,
  branch_diploma text,
  branch_entrance text,
  photo_url text,
  signature_url text,
  created_at timestamp without time zone DEFAULT now(),
  father_name text,
  mother_name text,
  address text,
  local_area text,
  exam_date text,
  exam_time text,
  reporting_time text,
  test_center_name text,
  test_center_address text,
  district text,
  state text,
  pincode text,
  qr_code_data text,
  CONSTRAINT hall_tickets_pkey PRIMARY KEY (id)
);

CREATE TABLE public.admin_users (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT admin_users_pkey PRIMARY KEY (id)
);
COMMIT;
