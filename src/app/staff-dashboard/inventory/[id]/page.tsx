
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { type Product } from '@/components/inventory/inventory-table';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';

type SaleHistoryItem = {
    id: string;
    created_at: string;
    quantity: number;
    price_at_sale: number;
    sales: {
        total_amount: number;
        created_at: string;
    } | null;
};


export default function ProductDetailPage() {
    const [product, setProduct] = useState<Product | null>(null);
    const [salesHistory, setSalesHistory] = useState<SaleHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const supabase = createClient();
    const id = params.id as string;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(value);
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    const logActivity = useCallback(async (user_id: string, product_name: string) => {
        const { error } = await supabase.rpc('log_staff_activity', {
            staff_id_param: user_id,
            action_param: 'view_product',
            product_id_param: id,
            details_param: `Viewed details for product: ${product_name}`
        });
        if (error) {
            console.warn("Failed to log activity:", error.message);
        }
    }, [supabase, id]);

    const fetchProductAndHistory = useCallback(async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            toast({ variant: "destructive", title: "Not authenticated" });
            setLoading(false);
            return;
        }

        // Fetch product details
        const { data: productData, error: productError } = await supabase
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (productError || !productData) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch product details.' });
            router.push('/staff-dashboard/inventory');
            return;
        }
        setProduct(productData as Product);

        // Log the activity
        logActivity(user.id, productData.name);

        // Fetch sales history
        const { data: historyData, error: historyError } = await supabase
            .from('sale_items')
            .select(`
                id,
                quantity,
                price_at_sale,
                created_at,
                sales (
                    total_amount,
                    created_at
                )
            `)
            .eq('product_id', id)
            .order('created_at', { ascending: false });

        if (historyError) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch sales history.' });
        } else {
            // @ts-ignore
            setSalesHistory(historyData || []);
        }

        setLoading(false);
    }, [id, supabase, toast, router, logActivity]);

    useEffect(() => {
        if (id) {
            fetchProductAndHistory();
        }
    }, [id, fetchProductAndHistory]);

    const StockStatus = ({ stock }: { stock: number }) => {
        if (stock === 0) return <Badge variant="destructive">Out of Stock</Badge>;
        if (stock < 10) return <Badge variant="warning">Low Stock</Badge>;
        return <Badge variant="success">In Stock</Badge>;
    };
    
    if (loading) {
        return (
            <div className="flex flex-col gap-4 py-4">
                <Skeleton className="h-8 w-32" />
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader><Skeleton className="h-6 w-48" /></CardHeader>
                            <CardContent>
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4 mt-2" />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    <Skeleton className="h-10 w-full" />
                                    <Skeleton className="h-10 w-full" />
                                    <Skeleton className="h-10 w-full" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                     <div className="md:col-span-1">
                        <Skeleton className="aspect-square w-full rounded-lg" />
                     </div>
                </div>
                 <Card>
                    <CardHeader><Skeleton className="h-6 w-40" /></CardHeader>
                    <CardContent>
                        <Skeleton className="h-32 w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (!product) {
        return null;
    }
    
    const profitMargin = product.selling_price - product.buying_price;

    return (
        <div className="flex flex-col gap-6 py-4">
            <div>
                <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Inventory
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
                <p className="text-muted-foreground">{product.category || 'Uncategorized'}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Product Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{product.description || 'No description provided.'}</p>
                        </CardContent>
                    </Card>

                    <Card>
                         <CardHeader>
                            <CardTitle>Pricing & Stock Details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm font-medium text-muted-foreground">Selling Price</p>
                                <p className="text-xl font-bold">{formatCurrency(product.selling_price)}</p>
                            </div>
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm font-medium text-muted-foreground">Buying Price</p>
                                <p className="text-xl font-bold">{formatCurrency(product.buying_price)}</p>
                            </div>
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm font-medium text-muted-foreground">Profit Margin</p>
                                <p className="text-xl font-bold">{formatCurrency(profitMargin)}</p>
                            </div>
                             <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm font-medium text-muted-foreground">Current Stock</p>
                                <div className="flex items-center gap-2">
                                     <p className="text-xl font-bold">{product.current_stock}</p>
                                     <StockStatus stock={product.current_stock}/>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                 <div className="md:col-span-1">
                    <Card>
                        <CardContent className="p-2">
                            <Image 
                                src={product.barcode ? `https://placehold.co/600x400?text=${encodeURIComponent(product.name)}` : 'https://placehold.co/600x400?text=No+Image'}
                                alt={product.name}
                                width={600}
                                height={400}
                                className="rounded-lg object-cover aspect-square"
                            />
                        </CardContent>
                    </Card>
                 </div>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Sales History</CardTitle>
                    <CardDescription>A log of all sales for this product.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-center">Quantity Sold</TableHead>
                                <TableHead className="text-right">Price at Sale</TableHead>
                                <TableHead className="text-right">Total Value</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {salesHistory.length > 0 ? (
                                salesHistory.map(sale => (
                                    <TableRow key={sale.id}>
                                        <TableCell>{sale.created_at ? formatDate(sale.created_at) : 'N/A'}</TableCell>
                                        <TableCell className="text-center">{sale.quantity}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(sale.price_at_sale)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(sale.price_at_sale * sale.quantity)}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        No sales history for this product yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    );
}
    
    