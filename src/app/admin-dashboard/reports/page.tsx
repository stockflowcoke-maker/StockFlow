
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { DollarSign, ShoppingBag, TrendingUp, Download, BarChart, LineChart } from 'lucide-react';
import { ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, ComposedChart, Bar } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

type ReportStats = {
    totalRevenue: number;
    totalSales: number;
    averageSaleValue: number;
};

type SalesDataPoint = {
    date: string;
    revenue: number;
};

type TopProduct = {
    name: string;
    unitsSold: number;
    revenue: number;
};

export default function ReportsPage() {
    const [stats, setStats] = useState<ReportStats | null>(null);
    const [salesData, setSalesData] = useState<SalesDataPoint[]>([]);
    const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();
    const { toast } = useToast();

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KES' }).format(value);
    };

    const fetchReportsData = useCallback(async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            toast({ variant: 'destructive', title: 'Not authenticated' });
            setLoading(false);
            return;
        }

        const { data: profile } = await supabase.from('profiles').select('manager_id, role').eq('id', user.id).single();
        const managerId = profile?.role === 'staff' ? profile.manager_id : user.id;

        if (!managerId) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not determine business owner.' });
            setLoading(false);
            return;
        }

        // Fetch all sales for the business (including staff sales)
        const { data: sales, error: salesError } = await supabase
            .from('sales')
            .select('total_amount, created_at, user_id')
            .in('user_id', [managerId, ...(await supabase.from('profiles').select('id').eq('manager_id', managerId)).data?.map(p => p.id) || []]);
            
        if (salesError) {
            toast({ variant: 'destructive', title: 'Error fetching sales data', description: salesError.message });
            setLoading(false);
            return;
        }

        // 1. Calculate KPIs
        const totalRevenue = sales.reduce((acc, sale) => acc + sale.total_amount, 0);
        const totalSales = sales.length;
        const averageSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;
        setStats({ totalRevenue, totalSales, averageSaleValue });

        // 2. Aggregate sales data for the chart (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const dailySales: { [key: string]: number } = {};

        for (let i = 0; i < 30; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const formattedDate = date.toLocaleDateString('en-CA'); // YYYY-MM-DD
            dailySales[formattedDate] = 0;
        }

        sales.filter(s => new Date(s.created_at) > thirtyDaysAgo).forEach(s => {
            const date = new Date(s.created_at).toLocaleDateString('en-CA');
            if (dailySales[date] !== undefined) {
                dailySales[date] += s.total_amount;
            }
        });

        const chartData = Object.entries(dailySales)
            .map(([date, revenue]) => ({ date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric'}), revenue }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setSalesData(chartData);


        // 3. Fetch top selling products
        const { data: topProductsData, error: topProductsError } = await supabase.rpc('get_top_selling_products', { p_user_id: managerId });
        
        if (topProductsError) {
            toast({ variant: 'destructive', title: 'Error fetching top products', description: topProductsError.message });
        } else {
             // @ts-ignore
            setTopProducts(topProductsData || []);
        }


        setLoading(false);
    }, [supabase, toast]);

    useEffect(() => {
        fetchReportsData();
    }, [fetchReportsData]);

    const handleExport = () => {
        if (!stats || salesData.length === 0 || topProducts.length === 0) {
            toast({ variant: 'destructive', title: 'No data to export' });
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";

        // KPIs
        csvContent += "Key Performance Indicators\n";
        csvContent += `Total Revenue,${stats.totalRevenue}\n`;
        csvContent += `Total Sales,${stats.totalSales}\n`;
        csvContent += `Average Sale Value,${stats.averageSaleValue}\n\n`;
        
        // Sales Data
        csvContent += "Sales Overview (Last 30 Days)\n";
        csvContent += "Date,Revenue\n";
        salesData.forEach(row => {
            csvContent += `${row.date},${row.revenue}\n`;
        });
        csvContent += "\n";

        // Top Products
        csvContent += "Top Selling Products\n";
        csvContent += "Product Name,Units Sold,Revenue\n";
        topProducts.forEach(row => {
            csvContent += `${row.name.replace(/,/g, '')},${row.unitsSold},${row.revenue}\n`;
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "sales_report.csv");
        document.body.appendChild(link);

        link.click();
        document.body.removeChild(link);

        toast({ title: 'Success', description: 'Report has been exported.' });
    };

    if (loading) {
        return (
            <div className="flex flex-col gap-6 py-4">
                <div className="flex justify-between items-center">
                    <div>
                        <Skeleton className="h-8 w-72" />
                        <Skeleton className="h-4 w-96 mt-2" />
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-10 w-64" />
                        <Skeleton className="h-10 w-28" />
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    <Card><CardHeader><Skeleton className="h-5 w-32" /></CardHeader><CardContent><Skeleton className="h-8 w-40" /><Skeleton className="h-4 w-48 mt-2" /></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-5 w-32" /></CardHeader><CardContent><Skeleton className="h-8 w-40" /><Skeleton className="h-4 w-48 mt-2" /></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-5 w-32" /></CardHeader><CardContent><Skeleton className="h-8 w-40" /><Skeleton className="h-4 w-48 mt-2" /></CardContent></Card>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <Card><CardHeader><Skeleton className="h-6 w-40" /></CardHeader><CardContent><Skeleton className="h-72 w-full" /></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-6 w-48" /></CardHeader><CardContent><Skeleton className="h-72 w-full" /></CardContent></Card>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-6 py-4">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Sales & Inventory Reports</h1>
                    <p className="text-muted-foreground">Analyze your business performance over time.</p>
                </div>
                <div className="flex items-center gap-2">
                    <DateRangePicker />
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats?.totalRevenue || 0)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                        <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.totalSales || 0}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average Sale Value</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats?.averageSaleValue || 0)}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid lg:grid-cols-5 gap-6">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Sales Overview (Last 30 Days)</CardTitle>
                        <CardDescription>A summary of your sales revenue.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <ComposedChart data={salesData}>
                                 <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${formatCurrency(value as number)}`} />
                                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} formatter={(value) => formatCurrency(value as number)} />
                                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Top Selling Products</CardTitle>
                        <CardDescription>Your best-performing products.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-center">Units</TableHead>
                                    <TableHead className="text-right">Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topProducts.length > 0 ? topProducts.map((product, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell className="text-center">{product.unitsSold}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(product.revenue)}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">No sales data yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
