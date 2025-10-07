
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, ShoppingCart, AlertTriangle } from 'lucide-react';
import { type CartItem } from '@/app/staff-dashboard/sales/page';
import { Separator } from '../ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';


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
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ShoppingCart />
            Current Sale
        </CardTitle>
        <CardDescription>Review items before completing the sale.</CardDescription>
      </CardHeader>
      <CardContent className="max-h-[400px] overflow-y-auto">
        {cartItems.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-center w-24">Qty</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cartItems.map((item) => (
                <TableRow key={item.id} className={item.quantity > item.current_stock ? 'bg-destructive/10' : ''}>
                  <TableCell>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(item.selling_price)}</p>
                  </TableCell>
                  <TableCell className="text-center">
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => onUpdateQuantity(item.id, parseInt(e.target.value, 10))}
                      className="w-20 h-9"
                      min="1"
                      max={item.current_stock}
                    />
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.selling_price * item.quantity)}</TableCell>
                  <TableCell>
                    <Button size="icon" variant="ghost" className="text-destructive h-8 w-8" onClick={() => onRemoveItem(item.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center text-muted-foreground py-10">
            <ShoppingCart className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2">Your cart is empty.</p>
            <p className="text-sm">Search or scan an item to get started.</p>
          </div>
        )}
      </CardContent>
      {cartItems.length > 0 && (
        <CardFooter className="flex-col items-stretch gap-4 pt-6">
            <Separator />
            <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
            </div>
            <Button onClick={onCheckout} disabled={cartItems.length === 0 || cartItems.some(i => i.quantity > i.current_stock)}>
                Complete Sale
            </Button>
            {cartItems.some(i => i.quantity > i.current_stock) && (
                <div className="text-destructive text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Please fix quantities exceeding stock.</span>
                </div>
            )}
        </CardFooter>
      )}
    </Card>
  );
}
