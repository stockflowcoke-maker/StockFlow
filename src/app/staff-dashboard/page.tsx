
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export default function StaffDashboardPage() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setLoading(false);
        }
        fetchUser();
    }, [supabase]);

  return (
    <div className="flex flex-col gap-6 py-4">
        <div>
            <h1 className="text-2xl font-bold">Welcome, {loading ? '...' : user?.user_metadata?.full_name || 'Staff Member'}!</h1>
            <p className="text-muted-foreground">This is your staff dashboard. Here's what you can do.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
           <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Point of Sale</CardTitle>
                    <CardDescription>Start a new sale transaction for a customer.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex items-center justify-center">
                    <ShoppingCart className="h-16 w-16 text-primary" />
                </CardContent>
                <CardFooter>
                     <Button asChild className="w-full">
                        <Link href="/admin-dashboard/sales">
                            Go to Sales
                        </Link>
                    </Button>
                </CardFooter>
           </Card>
        </div>
      </div>
  );
}
