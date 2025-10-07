
'use client';

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Pencil, Trash2, PlusCircle, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../ui/card';

export type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  selling_price: number;
  buying_price: number;
  current_stock: number;
  barcode: string | null;
  user_id: string;
  created_at: string;
};

type InventoryTableProps = {
  data: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
  loading: boolean;
  onAddNew: () => void;
  isStaff: boolean;
};

export function InventoryTable({ data, onEdit, onDelete, loading, onAddNew, isStaff }: InventoryTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(value);
  }

  const StockStatus = ({ stock }: { stock: number}) => {
    if (stock === 0) {
        return <Badge variant="destructive">Out of Stock</Badge>
    }
    if (stock < 10) {
        return <Badge variant="warning">Low Stock</Badge>
    }
    return <Badge variant="success">In Stock</Badge>
  }

  const pathPrefix = isStaff ? '/staff-dashboard' : '/admin-dashboard';
  
  if (loading) {
    return (
        <Card>
          <CardHeader className='flex-row justify-between items-center'>
            <div>
              <CardTitle>Inventory</CardTitle>
              <CardDescription>Manage your products and stock levels.</CardDescription>
            </div>
            <Skeleton className="h-10 w-32" />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {[...Array(isStaff ? 5 : 7)].map((_, i) => (
                                <TableCell key={i}><Skeleton className="h-5 w-full" /></TableCell>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                {[...Array(isStaff ? 5 : 7)].map((_, j) => (
                                    <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
          </CardContent>
        </Card>
    )
  }

  return (
    <Card>
       <CardHeader className='flex-row justify-between items-center'>
            <div>
              <CardTitle>Inventory</CardTitle>
              <CardDescription>Manage your products and stock levels.</CardDescription>
            </div>
            {!isStaff && (
                 <Button onClick={onAddNew}>
                    <PlusCircle className="mr-2 h-4 w-4"/>
                    Add New Product
                </Button>
            )}
        </CardHeader>
      <CardContent className="p-0">
        <div className="rounded-md border-t">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Barcode</TableHead>
                <TableHead className="text-center">Stock</TableHead>
                {!isStaff && <TableHead className="text-right">Buying Price</TableHead>}
                <TableHead className="text-right">Selling Price</TableHead>
                <TableHead className="w-20 text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length > 0 ? (
                data.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">
                        <Link href={`${pathPrefix}/inventory/${product.id}`} className="hover:underline hover:text-primary">
                            {product.name}
                        </Link>
                    </TableCell>
                    <TableCell><StockStatus stock={product.current_stock} /></TableCell>
                    <TableCell>{product.barcode || 'N/A'}</TableCell>
                    <TableCell className="text-center">{product.current_stock}</TableCell>
                    {!isStaff && <TableCell className="text-right">{formatCurrency(product.buying_price)}</TableCell>}
                    <TableCell className="text-right">{formatCurrency(product.selling_price)}</TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                           <DropdownMenuItem asChild>
                                <Link href={`${pathPrefix}/inventory/${product.id}`}><Eye className="mr-2 h-4 w-4" /> View</Link>
                           </DropdownMenuItem>
                          {!isStaff && (
                            <>
                                <DropdownMenuItem onSelect={() => onEdit(product)}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => onDelete(product.id)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={isStaff ? 6 : 7} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <h3 className="text-lg font-semibold">No products found</h3>
                      <p className="text-muted-foreground">Your inventory is currently empty.</p>
                      {!isStaff && (
                        <Button onClick={onAddNew} className="mt-2">
                            <PlusCircle className="mr-2 h-4 w-4"/>
                            Add New Product
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
