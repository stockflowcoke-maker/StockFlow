
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { InventoryTable, Product } from '@/components/inventory/inventory-table';
import { InventoryForm } from '@/components/inventory/inventory-form';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const supabase = createClient();
  const { toast } = useToast();

  const fetchUser = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to view inventory.' });
    }
  }, [supabase.auth, toast]);


  const fetchProducts = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error fetching products', description: error.message });
    } else {
      setProducts(data as Product[]);
    }
    setLoading(false);
  }, [user, supabase, toast]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user, fetchProducts]);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleDelete = async (productId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId);

    if (error) {
      toast({ variant: 'destructive', title: 'Error deleting product', description: error.message });
    } else {
      toast({ title: 'Success', description: 'Product deleted successfully.' });
      fetchProducts();
    }
  };

  const handleFormSave = async (values: Omit<Product, 'id' | 'created_at' | 'user_id'>) => {
    if (!user) return;

    if (editingProduct) {
      // Update
      const { error } = await supabase
        .from('products')
        .update(values)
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
        .insert([{ ...values, user_id: user.id }])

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


  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-muted-foreground">Manage your products here.</p>
        </div>
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Product
        </Button>
      </div>

      <InventoryForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleFormSave}
        product={editingProduct}
      />

      <InventoryTable
        data={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />
    </div>
  );
}
