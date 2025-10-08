
import * as React from 'react';
import {
  Package,
  Home,
  ShoppingCart,
  Users,
  LineChart,
  Settings,
  Bell,
  Search,
  PlusCircle,
} from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminDashboardClientLayout from './client-layout';
import { type Profile } from '@/lib/database.types';


export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();

  const { data: { user }, } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
      await supabase.auth.signOut();
      redirect('/login?error=Could not retrieve profile.');
  }

  if (profile.role !== 'admin' || profile.status !== 'active') {
      await supabase.auth.signOut();
      redirect(`/login?error=Access denied. Your account is not an active admin account.`);
  }

  return (
    <AdminDashboardClientLayout profile={profile}>
      {children}
    </AdminDashboardClientLayout>
  );
}
