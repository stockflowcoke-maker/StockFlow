
'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { type Product } from '../inventory/inventory-table';
import { ScrollArea } from '../ui/scroll-area';

type SaleItemSelectorProps = {
  products: Product[];
  onAddToCart: (product: Product) => void;
  loading: boolean;
};

export function SaleItemSelector({ products, onAddToCart, loading }: SaleItemSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(value);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Products</CardTitle>
        <Input
          placeholder="Search by name or barcode..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-4">
            {loading ? (
                <div className="flex justify-center items-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(product.selling_price)} • {product.current_stock > 0 ? `${product.current_stock} in stock` : 'Out of stock'}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => onAddToCart(product)} disabled={product.current_stock <= 0}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground">No products found.</p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
