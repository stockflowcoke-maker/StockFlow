
'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

type Profile = {
    role: string | null;
}

export default function ConfirmedPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const getProfile = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: profileData, error } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', user.id)
                    .single();
                
                if (profileData) {
                    setProfile(profileData);
                } else if (error) {
                    // Could be that profile is not created yet, redirect to login to be safe
                    router.push('/login?message=Account confirmed. Please log in.');
                }
            } else {
                // No user found, maybe they opened the link in another browser
                router.push('/login?message=Account confirmed. Please log in.');
            }
            setLoading(false);
        }

        getProfile();
    }, [router]);

    const getDashboardUrl = () => {
        if (!profile || !profile.role) return '/login';
        switch (profile.role) {
            case 'admin':
                return '/admin-dashboard';
            case 'super_admin':
                return '/super-admin-dashboard';
            case 'staff':
            case 'cashier':
            case 'stock_manager':
                return '/staff-dashboard';
            default:
                return '/login';
        }
    }

    return (
        <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                <div className="mx-auto h-16 w-16 text-green-600">
                    <CheckCircle className="h-16 w-16" />
                </div>
                <CardTitle className="mt-4 text-2xl font-headline tracking-tight text-green-700">
                    Email Confirmed!
                </CardTitle>
                <CardDescription className="mt-2 text-sm">
                    Your account is now active. You can now access your dashboard.
                </CardDescription>
            </CardHeader>
            <CardFooter>
                {loading ? (
                    <Button disabled className="w-full">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading Dashboard...
                    </Button>
                ) : (
                    <Button asChild className="w-full">
                        <Link href={getDashboardUrl()}>Go to Dashboard</Link>
                    </Button>
                )}
            </CardFooter>
        </Card>
    )
}
