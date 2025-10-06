
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, ShoppingCart } from 'lucide-react';
import { type CartItem } from '@/app/admin-dashboard/sales/page';
import { Separator } from '../ui/separator';

type SaleCartProps = {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
};

export function SaleCart({ cartItems, onUpdateQuantity, onRemoveItem, onCheckout }: SaleCartProps) {
  const total = cartItems.reduce((acc, item) => acc + item.selling_price * item.quantity, 0);
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(value);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ShoppingCart />
            Current Sale
        </CardTitle>
      </CardHeader>
      <CardContent>
        {cartItems.length > 0 ? (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{formatCurrency(item.selling_price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value, 10))}
                    className="w-20 h-9"
                    min="1"
                    max={item.current_stock}
                  />
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => onRemoveItem(item.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">Your cart is empty.</p>
        )}
      </CardContent>
      {cartItems.length > 0 && (
        <CardFooter className="flex-col items-stretch gap-4">
            <Separator />
            <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
            </div>
            <Button onClick={onCheckout} disabled={cartItems.length === 0}>
                Complete Sale
            </Button>
        </CardFooter>
      )}
    </Card>
  );
}
