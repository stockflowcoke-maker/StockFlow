
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { SaleItemSelector } from '@/components/sales/sale-item-selector';
import { SaleCart } from '@/components/sales/sale-cart';
import { type Product } from '@/components/inventory/inventory-table';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export type CartItem = Product & { quantity: number };

export default function SalesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);

  const fetchProducts = useCallback(async (userId: string) => {
    setLoading(true);
    
    // First, find the manager ID if the current user is a staff member
    const { data: profile } = await supabase.from('profiles').select('manager_id, role').eq('id', userId).single();
    
    const managerId = profile?.role === 'staff' ? profile.manager_id : userId;

    if (!managerId) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not determine the business owner.' });
        setLoading(false);
        return;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', managerId);

    if (error) {
      toast({ variant: 'destructive', title: 'Error fetching products', description: error.message });
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  }, [supabase, toast]);

  useEffect(() => {
    const getUserAndFetchProducts = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setUser(user);
            fetchProducts(user.id);
        } else {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
            setLoading(false);
        }
    }
    getUserAndFetchProducts();
  }, [supabase, toast, fetchProducts]);

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity < product.current_stock) {
          return prevCart.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        } else {
          toast({ variant: 'warning', title: 'Stock limit reached', description: `No more ${product.name} in stock.`});
          return prevCart;
        }
      }
      if (product.current_stock > 0) {
        toast({ title: 'Item Added', description: `${product.name} has been added to the sale.`});
        return [...prevCart, { ...product, quantity: 1 }];
      } else {
        toast({ variant: 'destructive', title: 'Out of stock', description: `${product.name} is out of stock.` });
        return prevCart;
      }
    });
  };

  const updateCartQuantity = (productId: string, newQuantity: number) => {
    setCart((prevCart) => {
      const productInStock = products.find(p => p.id === productId);
      if (productInStock && newQuantity > productInStock.current_stock) {
        toast({ variant: 'warning', title: 'Stock limit reached', description: `Only ${productInStock.current_stock} units of ${productInStock.name} available.`});
        return prevCart.map((item) => item.id === productId ? {...item, quantity: productInStock.current_stock } : item);
      }
      if (newQuantity <= 0) {
        return prevCart.filter((item) => item.id !== productId);
      }
      return prevCart.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      );
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };
  
  const handleCheckout = async () => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Authenticated', description: 'You must be logged in to perform a checkout.' });
        return;
    }

    // 1. Create a single sale entry
    const totalAmount = cart.reduce((acc, item) => acc + item.selling_price * item.quantity, 0);
    const { data: saleData, error: saleError } = await supabase
        .from('sales')
        .insert({
            user_id: user.id, // The sale is recorded against the staff member who made it
            total_amount: totalAmount,
        })
        .select()
        .single();

    if (saleError || !saleData) {
        toast({ variant: 'destructive', title: 'Checkout Error', description: saleError?.message || "Failed to create sale record." });
        return;
    }

    // 2. Create sale_items entries for each item in the cart
    const saleItems = cart.map(item => ({
        sale_id: saleData.id,
        product_id: item.id,
        quantity: item.quantity,
        price_at_sale: item.selling_price,
    }));

    const { error: saleItemsError } = await supabase.from('sale_items').insert(saleItems);

    if (saleItemsError) {
        toast({ variant: 'destructive', title: 'Checkout Error', description: saleItemsError.message });
        // Consider deleting the created sale record here for consistency
        return;
    }

    // 3. Update stock for each product
    const stockUpdates = cart.map(item => 
        supabase
            .from('products')
            .update({ current_stock: item.current_stock - item.quantity })
            .eq('id', item.id)
    );

    const updateResults = await Promise.all(stockUpdates);
    const updateErrors = updateResults.filter(res => res.error);

    if (updateErrors.length > 0) {
        toast({ variant: 'destructive', title: 'Stock Update Error', description: "Some products could not be updated. Please check inventory manually." });
    }

    toast({ title: 'Checkout Successful', description: 'Sale has been recorded and inventory updated.' });
    setCart([]);
    if(user) fetchProducts(user.id); // Refresh products to show updated stock
};


  return (
    <div className="flex flex-col gap-4 py-4">
      <div>
        <h1 className="text-2xl font-bold">Point of Sale</h1>
        <p className="text-muted-foreground">
          Create a new sale by selecting products from your inventory.
        </p>
      </div>
      <div className="grid lg:grid-cols-2 gap-8 items-start">
        <Card className="flex-1">
            <CardHeader>
                <CardTitle>Scan or Search Products</CardTitle>
            </CardHeader>
            <CardContent>
                <SaleItemSelector products={products} onAddToCart={addToCart} loading={loading} />
            </CardContent>
        </Card>
        
        <SaleCart 
          cartItems={cart} 
          onUpdateQuantity={updateCartQuantity}
          onRemoveItem={removeFromCart}
          onCheckout={handleCheckout}
        />
      </div>
    </div>
  );
}
