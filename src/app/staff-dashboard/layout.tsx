
import * as React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import StaffDashboardClientLayout from './client-layout';
import { type Profile } from '@/lib/database.types';


export default async function StaffDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const { data: { user }, } = await supabase.auth.getUser();

  if (!user) {
    redirect('/staff-login');
  }
  
  const { data: staffProfile, error: staffError } = await supabase
    .from('profiles')
    .select('manager_id, role, status')
    .eq('id', user.id)
    .single();

  if (staffError || !staffProfile) {
    await supabase.auth.signOut();
    redirect('/staff-login?error=Could not retrieve profile.');
  }

  const isStaff = staffProfile.role === 'staff' || staffProfile.role === 'cashier' || staffProfile.role === 'stock_manager';
  if (!isStaff || staffProfile.status !== 'active') {
    await supabase.auth.signOut();
    redirect('/staff-login?error=Access denied. Your account is not an active staff account.');
  }

  if (!staffProfile.manager_id) {
    await supabase.auth.signOut();
    redirect('/staff-login?error=Your account is not linked to a manager.');
  }

  const { data: managerProfile, error: managerError } = await supabase
    .from('profiles')
    .select('business_name, image_url')
    .eq('id', staffProfile.manager_id)
    .single();

  if (managerError || !managerProfile) {
      // Don't sign out, but the business context will be missing.
      // The client layout can handle this gracefully.
  }
  
  return (
    <StaffDashboardClientLayout 
      userProfile={staffProfile} 
      businessProfile={managerProfile}
    >
      {children}
    </StaffDashboardClientLayout>
  );
}
