
'use client';

import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { type Product } from '../inventory/inventory-table';
import { ScrollArea } from '../ui/scroll-area';
import { useDebounce } from 'use-debounce';

type SaleItemSelectorProps = {
  products: Product[];
  onAddToCart: (product: Product) => void;
  loading: boolean;
};

export function SaleItemSelector({ products, onAddToCart, loading }: SaleItemSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm] = useDebounce(searchTerm, 300);

  const filteredProducts = useMemo(() => {
    if (!debouncedSearchTerm) {
      return products;
    }
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        product.barcode?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [products, debouncedSearchTerm]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(value);
  };

  return (
    <div className="flex flex-col gap-4">
      <Input
        placeholder="Search by name or barcode..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        autoFocus
      />
      <ScrollArea className="h-[400px] border rounded-md">
        <div className="p-4 space-y-2">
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
                <Button size="sm" variant="outline" onClick={() => onAddToCart(product)} disabled={product.current_stock <= 0}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add
                </Button>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-10">No products found.</p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
