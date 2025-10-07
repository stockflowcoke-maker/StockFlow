
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { DollarSign, Package, AlertTriangle, Boxes, TrendingUp, Target, ShieldCheck, Percent, Banknote } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import React, { useEffect, useState } from "react";
import { InventoryStatusChart } from "@/components/charts/inventory-status-chart";
import { SalesOrdersChart } from "@/components/charts/sales-orders-chart";

type OverviewStats = {
    totalProducts: number;
    totalStock: number;
    inventoryValue: number;
    lowStockItems: number;
    outOfStockItems: number;
}

const StatCard = ({ title, value, icon: Icon, description }: { title: string, value: string | number, icon: React.ElementType, description?: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </CardContent>
    </Card>
);

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<OverviewStats | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // Fetch the current user's profile to see if they are staff
                const { data: profile } = await supabase.from('profiles').select('manager_id, role').eq('id', user.id).single();

                // Determine the correct ID to filter products by (admin's own ID or their manager's ID)
                const managerId = profile?.role === 'staff' ? profile.manager_id : user.id;

                if (!managerId) {
                    console.error("Could not determine the business owner.");
                    setLoading(false);
                    return;
                }

                const { data: products, error: productsError } = await supabase
                    .from('products')
                    .select('selling_price, current_stock')
                    .eq('user_id', managerId);

                if (productsError) {
                    console.error("Error fetching products:", productsError);
                    setLoading(false);
                    return;
                }

                const totalProducts = products.length;
                const totalStock = products.reduce((acc, p) => acc + p.current_stock, 0);
                const inventoryValue = products.reduce((acc, p) => acc + (p.selling_price * p.current_stock), 0);
                const lowStockItems = products.filter(p => p.current_stock > 0 && p.current_stock < 10).length;
                const outOfStockItems = products.filter(p => p.current_stock === 0).length;

                setStats({
                    totalProducts,
                    totalStock,
                    inventoryValue,
                    lowStockItems,
                    outOfStockItems
                });
            }
            setLoading(false);
        }

        fetchStats();
    }, [supabase]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'KES',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    }
    
  return (
    <div className="flex flex-col gap-6 py-4">
        <div>
            <h1 className="text-2xl font-bold">Inventory Management KPIs</h1>
            <p className="text-muted-foreground">Period: This month</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Inventory Turnover Ratio" value={loading ? '...' : '1.1'} icon={TrendingUp} />
            <StatCard title="Average Inventory" value={loading ? '...' : formatCurrency(stats?.inventoryValue ?? 0)} icon={Banknote} />
            <StatCard title="Cost of Goods Sold" value={loading ? '...' : formatCurrency(1668573)} icon={DollarSign} />
            <StatCard title="Service Level" value={loading ? '...' : '95.2%'} icon={Target} />
            <StatCard title="Days to Sell Inventory" value={loading ? '...' : '16.2'} icon={Package} />
            <StatCard title="Lead Time" value={loading ? '...' : '14.1'} icon={AlertTriangle} />
            <StatCard title="Perfect Order Rate" value={loading ? '...' : '94.7%'} icon={ShieldCheck} />
            <StatCard title="Rate of Return" value={loading ? '...' : '2.1%'} icon={Percent} />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Sales Orders</CardTitle>
                </CardHeader>
                <CardContent>
                    <SalesOrdersChart />
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Inventory</CardTitle>
                </CardHeader>
                <CardContent>
                    <InventoryStatusChart 
                        inStock={stats ? stats.totalProducts - stats.lowStockItems - stats.outOfStockItems : 0}
                        lowStock={stats?.lowStockItems ?? 0}
                        outOfStock={stats?.outOfStockItems ?? 0}
                        loading={loading}
                    />
                </CardContent>
            </Card>
        </div>
      </div>
  );
}

    
