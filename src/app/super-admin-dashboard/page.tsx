
'use client';

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card";
import { Users, Package, CircleDollarSign, Hourglass } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import React, { useEffect, useState } from "react";

type SuperAdminStats = {
    totalClients: number;
    pendingApprovals: number;
    totalProducts: number;
    totalSalesValue: number;
    totalStaff: number;
}

export default function SuperAdminDashboardPage() {
    const [stats, setStats] = useState<SuperAdminStats | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);

            // Parallel fetching
            const [
                { count: totalClients, error: clientsError },
                { count: pendingApprovals, error: pendingError },
                { count: totalProducts, error: productsError },
                { data: salesData, error: salesError },
                { count: totalStaff, error: staffError }
            ] = await Promise.all([
                supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'admin').eq('status', 'active'),
                supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
                supabase.from('products').select('*', { count: 'exact', head: true }),
                supabase.from('sales').select('total_amount'),
                supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'staff')
            ]);
            
            if (clientsError || pendingError || productsError || salesError || staffError) {
                console.error("Error fetching super admin stats:", { clientsError, pendingError, productsError, salesError, staffError });
                setLoading(false);
                return;
            }

            const totalSalesValue = salesData.reduce((acc, sale) => acc + sale.total_amount, 0);

            setStats({
                totalClients: totalClients ?? 0,
                pendingApprovals: pendingApprovals ?? 0,
                totalProducts: totalProducts ?? 0,
                totalSalesValue: totalSalesValue,
                totalStaff: totalStaff ?? 0,
            });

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
            <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Registered Clients
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{stats?.totalClients ?? 0}</div>}
                  <p className="text-xs text-muted-foreground">
                    All approved businesses
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Active Staff
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{stats?.totalStaff ?? 0}</div>}
                  <p className="text-xs text-muted-foreground">
                    Across all businesses
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                  <Hourglass className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                 {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{stats?.pendingApprovals ?? 0}</div>}
                  <p className="text-xs text-muted-foreground">
                    New businesses to review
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
                    Across all clients
                  </p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Sales Value</CardTitle>
                  <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {loading ? <div className="text-2xl font-bold">...</div> : <div className="text-2xl font-bold">{formatCurrency(stats?.totalSalesValue ?? 0)}</div>}
                  <p className="text-xs text-muted-foreground">
                    All-time sales value
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
      );
}
