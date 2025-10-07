
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { InventoryTable, Product } from '@/components/inventory/inventory-table';
import { usePathname } from 'next/navigation';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { toast } = useToast();
  const pathname = usePathname();
  const isStaffDashboard = pathname.startsWith('/staff-dashboard');


  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
     if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to view inventory.' });
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase.from('profiles').select('manager_id, role').eq('id', user.id).single();
    
    // Staff see their manager's products, Admins see their own.
    const managerId = profile?.role === 'staff' ? profile.manager_id : user.id;

     if (!managerId) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not determine the business owner.' });
        setLoading(false);
        return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', managerId)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error fetching products', description: error.message });
    } else {
      setProducts(data as Product[]);
    }
    setLoading(false);
  }, [supabase, toast]);


  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="flex flex-col gap-4">
      <InventoryTable
        data={products}
        onEdit={() => {}} // Staff cannot edit
        onDelete={() => {}} // Staff cannot delete
        loading={loading}
        onAddNew={() => {}} // Staff cannot add new
        isStaff={isStaffDashboard}
      />
    </div>
  );
}
