
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { InventoryTable, Product } from '@/components/inventory/inventory-table';
import { InventoryForm } from '@/components/inventory/inventory-form';
import { usePathname } from 'next/navigation';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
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
    setUser(user);

    const { data: profile } = await supabase.from('profiles').select('manager_id, role').eq('id', user.id).single();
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

  const handleEdit = (product: Product) => {
    if (isStaffDashboard) return;
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    if (isStaffDashboard) return;
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (isStaffDashboard || !user) return;

    // Check if the product has associated sale_items records
    const { count, error: saleItemsError } = await supabase
        .from('sale_items')
        .select('*', { count: 'exact', head: true })
        .eq('product_id', productId);

    if (saleItemsError) {
        toast({ variant: 'destructive', title: 'Error checking dependencies', description: saleItemsError.message });
        return;
    }

    if (count !== null && count > 0) {
        toast({ 
            variant: 'destructive', 
            title: 'Cannot Delete Product', 
            description: `This product cannot be deleted because it is associated with ${count} sale record(s).` 
        });
        return;
    }
    
    // If no dependencies, proceed with deletion
    const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

    if (error) {
        toast({ variant: 'destructive', title: 'Error deleting product', description: error.message });
    } else {
        toast({ title: 'Success', description: 'Product deleted successfully.' });
        fetchProducts(); // Refresh the product list
    }
};


  const handleFormSave = async (values: Omit<Product, 'id' | 'created_at' | 'user_id'>) => {
    if (isStaffDashboard || !user) return;
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to save a product.' });
        return;
    }

    // Barcode uniqueness check
    if (values.barcode) {
        const { data, error } = await supabase
            .from('products')
            .select('id')
            .eq('barcode', values.barcode)
            .eq('user_id', currentUser.id)
            .single();

        if (data && data.id !== editingProduct?.id) {
            toast({ variant: 'destructive', title: 'Error', description: 'This barcode is already assigned to another product.' });
            return;
        }
        if (error && error.code !== 'PGRST116') { // Ignore 'No rows found' error
            toast({ variant: 'destructive', title: 'Error checking barcode', description: error.message });
            return;
        }
    }


    if (editingProduct) {
      // Update
      const { error } = await supabase
        .from('products')
        .update({
          name: values.name,
          description: values.description,
          category: values.category,
          barcode: values.barcode,
          selling_price: values.selling_price,
          buying_price: values.buying_price,
          current_stock: values.current_stock,
        })
        .eq('id', editingProduct.id)
      
      if (error) {
        toast({ variant: 'destructive', title: 'Error updating product', description: error.message });
      } else {
        toast({ title: 'Success', description: 'Product updated successfully.' });
      }
    } else {
      // Create
      const { error } = await supabase
        .from('products')
        .insert([{ 
            ...values, 
            user_id: currentUser.id 
        }])

      if (error) {
        toast({ variant: 'destructive', title: 'Error adding product', description: error.message });
      } else {
        toast({ title: 'Success', description: 'Product added successfully.' });
      }
    }
    
    setIsFormOpen(false);
    setEditingProduct(null);
    fetchProducts();
  };

  const handleBarcodeScan = async (barcode: string) => {
    if (!user) return null;
    const { data: profile } = await supabase.from('profiles').select('manager_id, role').eq('id', user.id).single();
    const managerId = profile?.role === 'staff' ? profile.manager_id : user.id;
    if (!managerId) return null;

    const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('barcode', barcode)
        .eq('user_id', managerId)
        .single();
    
    if (data) {
        toast({ title: 'Product Found', description: `Loaded details for ${data.name}.` });
        setEditingProduct(data);
        return data;
    }
    if (error && error.code !== 'PGRST116') {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch item by barcode.' });
    } else {
        toast({ title: 'New Barcode', description: 'No existing product found with this barcode. You can add it now.' });
        setEditingProduct(null);
    }
    return null;
  }


  return (
    <div className="flex flex-col gap-4">
      {!isStaffDashboard && (
        <InventoryForm
          isOpen={isFormOpen}
          onOpenChange={setIsFormOpen}
          onSave={handleFormSave}
          product={editingProduct}
          onBarcodeScanned={handleBarcodeScan}
        />
      )}

      <InventoryTable
        data={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        onAddNew={handleAddNew}
        isStaff={isStaffDashboard}
      />
    </div>
  );
}
