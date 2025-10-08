
import { createClient } from "@/lib/supabase/server";
import { ClientsTable } from "./clients/clients-table";
import { Users, Hourglass, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Suspense } from "react";

// This forces the page to be dynamically rendered, ensuring fresh data.
export const dynamic = 'force-dynamic';

async function getStats() {
    const supabase = createClient();
    const [
        { count: totalClients, error: clientsError },
        { count: pendingApprovals, error: pendingError },
        { count: totalStaff, error: staffError }
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'admin').eq('status', 'active'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).neq('role', 'admin').neq('role', 'super_admin') // Count all non-admin roles as staff
    ]);

    if (clientsError || pendingError || staffError) {
        console.error("Error fetching super admin stats:", { clientsError, pendingError, staffError });
        return { totalClients: 0, pendingApprovals: 0, totalStaff: 0 };
    }

    return {
        totalClients: totalClients ?? 0,
        pendingApprovals: pendingApprovals ?? 0,
        totalStaff: totalStaff ?? 0,
    };
}

async function getProfiles() {
    const supabase = createClient();
    const { data: profiles, error } = await supabase.from("profiles").select("*").order('created_at', { ascending: false });

    if (error) {
        console.error("Error fetching profiles:", error);
        return [];
    }
    return profiles || [];
}

export default async function SuperAdminDashboardPage() {
    const stats = await getStats();
    const profiles = await getProfiles();

    return (
        <div className="flex flex-col gap-4 py-4">
            <h1 className="text-2xl font-bold">System Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Active Clients
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalClients}</div>
                  <p className="text-xs text-muted-foreground">
                    Approved and active businesses
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                  <Hourglass className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                 <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
                  <p className="text-xs text-muted-foreground">
                    New businesses awaiting review
                  </p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Staff Accounts</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStaff}</div>
                  <p className="text-xs text-muted-foreground">
                    Across all businesses
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="h-6 w-6 text-primary" />
                        <CardTitle>Client Management</CardTitle>
                    </div>
                    <CardDescription>Approve, suspend, or manage client accounts across the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<div>Loading clients...</div>}>
                        <ClientsTable data={profiles} />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
      );
}
