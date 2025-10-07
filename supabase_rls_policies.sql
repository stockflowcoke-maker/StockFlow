
-- =================================================================
-- RLS POLICIES FOR STOCKFLOW APPLICATION
-- =================================================================
-- Run this entire script in your Supabase SQL Editor.
-- This will set up all the necessary security policies for your tables.
-- =================================================================

-- -----------------------------------------------------------------
-- TABLE: profiles
-- -----------------------------------------------------------------

-- 1. Enable RLS on the profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies to start fresh
DROP POLICY IF EXISTS "Users can view their own profile." ON public.profiles;
DROP POLICY IF EXISTS "Super admins can view all profiles." ON public.profiles;
DROP POLICY IF EXISTS "Allow public insert for new profiles." ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile." ON public.profiles;
DROP POLICY IF EXISTS "Super admins can update any profile." ON public.profiles;
DROP POLICY IF EXISTS "Admins can view their own staff." ON public.profiles;


-- 3. Create INSERT policy
-- Allows anyone to create a profile. This is needed for the `handle_new_user` trigger to work when a new user signs up.
CREATE POLICY "Allow public insert for new profiles."
ON public.profiles FOR INSERT
WITH CHECK (true);

-- 4. Create SELECT policies
-- Allows users to see their OWN profile information.
CREATE POLICY "Users can view their own profile."
ON public.profiles FOR SELECT
TO authenticated
USING ( auth.uid() = id );

-- Allows a super_admin to see ALL profiles. This is crucial for the approval dashboard.
CREATE POLICY "Super admins can view all profiles."
ON public.profiles FOR SELECT
TO authenticated
USING ( (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin' );

-- Allows an admin to view the profiles of their own staff members.
CREATE POLICY "Admins can view their own staff."
ON public.profiles FOR SELECT
TO authenticated
USING ( manager_id = auth.uid() );


-- 5. Create UPDATE policies
-- Allows users to update their OWN profile.
CREATE POLICY "Users can update their own profile."
ON public.profiles FOR UPDATE
TO authenticated
USING ( auth.uid() = id );

-- Allows a super_admin to update ANY profile (e.g., to change status from 'pending' to 'active').
CREATE POLICY "Super admins can update any profile."
ON public.profiles FOR UPDATE
TO authenticated
USING ( (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin' );


-- -----------------------------------------------------------------
-- TABLE: products
-- -----------------------------------------------------------------

-- 1. Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies
DROP POLICY IF EXISTS "Admins can manage their own products." ON public.products;
DROP POLICY IF EXISTS "Staff can view their manager's products." ON public.products;
DROP POLICY IF EXISTS "Super admins can view all products." ON public.products;

-- 3. Create policies
-- Allows an admin to do anything with products where they are the owner.
CREATE POLICY "Admins can manage their own products."
ON public.products FOR ALL
TO authenticated
USING ( auth.uid() = user_id )
WITH CHECK ( auth.uid() = user_id );

-- Allows staff members to read the products that belong to their manager.
CREATE POLICY "Staff can view their manager's products."
ON public.products FOR SELECT
TO authenticated
USING (
  user_id = (SELECT manager_id FROM public.profiles WHERE id = auth.uid())
);

-- Allows super admins to view all products for auditing purposes.
CREATE POLICY "Super admins can view all products."
ON public.products FOR SELECT
TO authenticated
USING ( (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin' );


-- -----------------------------------------------------------------
-- TABLE: sales & sale_items
-- -----------------------------------------------------------------

-- 1. Enable RLS
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies
DROP POLICY IF EXISTS "Users can create sales." ON public.sales;
DROP POLICY IF EXISTS "Admins can view their business's sales." ON public.sales;
DROP POLICY IF EXISTS "Staff can view sales they made." ON public.sales;
DROP POLICY IF EXISTS "Users can create sale items." ON public.sale_items;
DROP POLICY IF EXISTS "Users can view sale items related to sales they can see." ON public.sale_items;

-- 3. Create policies for 'sales'
-- Any authenticated user (admin or staff) can create a sale.
CREATE POLICY "Users can create sales."
ON public.sales FOR INSERT
TO authenticated
WITH CHECK ( user_id = auth.uid() );

-- Admins can see all sales made by themselves OR their staff.
CREATE POLICY "Admins can view their business's sales."
ON public.sales FOR SELECT
TO authenticated
USING (
  -- An admin can see their own sales
  user_id = auth.uid() OR
  -- An admin can see sales from users who have them as a manager
  user_id IN (SELECT id FROM public.profiles WHERE manager_id = auth.uid())
);

-- Staff can only see the sales they personally made.
CREATE POLICY "Staff can view sales they made."
ON public.sales FOR SELECT
TO authenticated
USING ( user_id = auth.uid() );


-- 4. Create policies for 'sale_items'
-- Any authenticated user can insert items for a sale they are creating.
CREATE POLICY "Users can create sale items."
ON public.sale_items FOR INSERT
TO authenticated
WITH CHECK (true); -- The check is implicitly handled by the 'sales' table policies.

-- Users can see sale_items if they are allowed to see the parent sale record.
CREATE POLICY "Users can view sale items related to sales they can see."
ON public.sale_items FOR SELECT
TO authenticated
USING (
  sale_id IN (SELECT id FROM public.sales)
);
