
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
    DropdownMenuSeparator,
    DropdownMenuCheckboxItem,
  } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Pencil, Trash2, PlusCircle, Eye, ChevronDownIcon, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../ui/card';
import { Input } from '../ui/input';
import { useReactTable, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';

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
  
  const columns: ColumnDef<Product>[] = React.useMemo(() => [
      {
        accessorKey: "name",
        header: 'Name',
        cell: ({ row }) => (
            <Link href={`${pathPrefix}/inventory/${row.original.id}`} className="hover:underline hover:text-primary font-medium">
                {row.getValue("name")}
            </Link>
        ),
      },
      {
        accessorKey: "category",
        header: 'Category',
      },
      {
        accessorKey: "current_stock",
        header: 'Status',
        cell: ({ row }) => <StockStatus stock={row.getValue("current_stock")} />,
      },
      {
        accessorKey: "barcode",
        header: 'Barcode',
        cell: ({ row }) => row.getValue("barcode") || 'N/A',
      },
      {
        id: 'stock',
        accessorKey: 'current_stock',
        header: () => <div className="text-center">Stock</div>,
        cell: ({ row }) => <div className="text-center">{row.getValue('stock')}</div>,
      },
      ...(!isStaff ? [{
        id: 'buying_price',
        accessorKey: 'buying_price',
        header: () => <div className="text-right">Buying Price</div>,
        cell: ({ row }) => <div className="text-right">{formatCurrency(row.getValue("buying_price"))}</div>,
      }] : []),
      {
        id: 'selling_price',
        accessorKey: 'selling_price',
        header: () => <div className="text-right">Selling Price</div>,
        cell: ({ row }) => <div className="text-right">{formatCurrency(row.getValue("selling_price"))}</div>,
      },
      {
        id: "actions",
        cell: ({ row }) => {
            const product = row.original;
            return (
                 <div className="text-center">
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
                 </div>
            )
        },
    },
  ], [isStaff, pathPrefix]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  
  const categories = React.useMemo(() => {
    const categorySet = new Set(data.map(p => p.category).filter(Boolean));
    return ['All', ...Array.from(categorySet)] as string[];
  }, [data]);

  const handleCategoryFilter = (category: string) => {
    const categoryColumn = table.getColumn('category');
    if (categoryColumn) {
        if (category === 'All') {
            categoryColumn.setFilterValue('');
        } else {
            categoryColumn.setFilterValue(category);
        }
    }
  };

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
       <CardHeader>
            <div className="flex justify-between items-start">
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
            </div>
             <div className="flex items-center gap-2 pt-4">
                <Input
                  placeholder="Filter by product name..."
                  value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
                  onChange={(event) =>
                    table.getColumn("name")?.setFilterValue(event.target.value)
                  }
                  className="max-w-sm"
                />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="ml-auto">
                            <Filter className="mr-2 h-4 w-4" /> 
                            Category
                            <ChevronDownIcon className="ml-2 h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {categories.map((category) => (
                          <DropdownMenuCheckboxItem
                            key={category}
                            checked={table.getColumn('category')?.getFilterValue() === category || (category === 'All' && !table.getColumn('category')?.getFilterValue())}
                            onSelect={() => handleCategoryFilter(category)}
                          >
                            {category}
                          </DropdownMenuCheckboxItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
             </div>
        </CardHeader>
      <CardContent className="p-0">
        <div className="rounded-md border-t">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map(headerGroup => (
                  <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map(header => (
                          <TableHead key={header.id}>
                              {header.isPlaceholder ? null : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                              )}
                          </TableHead>
                      ))}
                  </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map(cell => (
                        <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-48 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <h3 className="text-lg font-semibold">No products found</h3>
                      <p className="text-muted-foreground">Your inventory is currently empty or does not match the filter.</p>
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
         <div className="flex items-center justify-end space-x-2 py-4 px-4">
            <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredRowModel().rows.length} product(s) found.
            </div>
            <div className="space-x-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
            >
                Previous
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
            >
                Next
            </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}

    