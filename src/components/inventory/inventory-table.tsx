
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
import { MoreHorizontal, Pencil, Trash2, PlusCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';
import { Card, CardHeader, CardContent } from '../ui/card';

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
};

export function InventoryTable({ data, onEdit, onDelete, loading, onAddNew }: InventoryTableProps) {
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
    return <Badge variant="default" className="bg-green-500 hover:bg-green-600">In Stock</Badge>
  }
  
  if (loading) {
    return (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-[250px]" />
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead><Skeleton className="h-4 w-[20px]" /></TableHead>
                            <TableHead><Skeleton className="h-4 w-[150px]" /></TableHead>
                            <TableHead><Skeleton className="h-4 w-[80px]" /></TableHead>
                            <TableHead><Skeleton className="h-4 w-[50px]" /></TableHead>
                            <TableHead><Skeleton className="h-4 w-[100px]" /></TableHead>
                            <TableHead><Skeleton className="h-4 w-[100px]" /></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-[20px]" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-[50px]" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                                <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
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
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <span className="sr-only">Checkbox</span>
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Barcode</TableHead>
              <TableHead className="text-center">Stock</TableHead>
              <TableHead className="text-right">Buying Price</TableHead>
              <TableHead className="text-right">Selling Price</TableHead>
              <TableHead className="w-20">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length > 0 ? (
              data.map((product) => (
                <TableRow key={product.id}>
                   <TableCell>
                      <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                   </TableCell>
                  <TableCell className="font-medium">
                      <Link href={`/admin-dashboard/inventory/${product.id}`} className="hover:underline hover:text-primary">
                          {product.name}
                      </Link>
                  </TableCell>
                  <TableCell><StockStatus stock={product.current_stock} /></TableCell>
                  <TableCell>{product.barcode || 'N/A'}</TableCell>
                  <TableCell className="text-center">{product.current_stock}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product.buying_price)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(product.selling_price)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => onEdit(product)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onDelete(product.id)} className="text-destructive">
                           <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <h3 className="text-lg font-semibold">No products found</h3>
                    <p className="text-muted-foreground">Get started by adding a new product.</p>
                    <Button onClick={onAddNew} className="mt-2">
                        <PlusCircle className="mr-2 h-4 w-4"/>
                        Add New Product
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
