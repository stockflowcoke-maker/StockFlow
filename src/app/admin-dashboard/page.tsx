
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, Package, AlertTriangle, Boxes } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import React, { useEffect, useState } from "react";

type OverviewStats = {
    totalProducts: number;
    totalStock: number;
    inventoryValue: number;
    lowStockItems: number;
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<OverviewStats | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                // Fetch products for the logged in user
                const { data: products, error: productsError } = await supabase
                    .from('products')
                    .select('selling_price, current_stock');

                if (productsError) {
                    console.error("Error fetching products:", productsError);
                    setLoading(false);
                    return;
                }

                const totalProducts = products.length;
                const totalStock = products.reduce((acc, p) => acc + p.current_stock, 0);
                const inventoryValue = products.reduce((acc, p) => acc + (p.selling_price * p.current_stock), 0);
                const lowStockItems = products.filter(p => p.current_stock < 10).length;

                setStats({
                    totalProducts,
                    totalStock,
                    inventoryValue,
                    lowStockItems,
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
    <div className="flex flex-col gap-4 py-4">
        <h1 className="text-2xl font-bold">Welcome to your Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Inventory Value
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{formatCurrency(stats?.inventoryValue ?? 0)}</div>}
              <p className="text-xs text-muted-foreground">
                Total value of all items
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{stats?.totalProducts ?? 0}</div>}
              <p className="text-xs text-muted-foreground">
                Distinct items in inventory
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stock Quantity</CardTitle>
              <Boxes className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{stats?.totalStock ?? 0}</div>}
              <p className="text-xs text-muted-foreground">
                Total units of all products
              </p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{stats?.lowStockItems ?? 0}</div>}
              <p className="text-xs text-muted-foreground">
                Items with less than 10 units
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
  );
}
