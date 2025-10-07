
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Upload, Copy } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { type Profile } from '@/lib/database.types';
import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();
    const { toast } = useToast();

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            
            if (error) {
                toast({ variant: 'destructive', title: 'Error fetching profile', description: error.message });
            } else {
                setProfile(data);
            }
        }
        setLoading(false);
    }, [supabase, toast]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);
    
    const handleSaveChanges = async () => {
        if (!profile) return;
        
        const { error } = await supabase
            .from('profiles')
            .update({
                business_name: profile.business_name,
                // description: profile.description, // description is not in profiles table
                phone_number: profile.phone_number
            })
            .eq('id', profile.id);

        if (error) {
            toast({ variant: 'destructive', title: 'Error updating profile', description: error.message });
        } else {
            toast({ title: 'Success', description: 'Your profile has been updated.' });
        }
    }

    const handleCopyToClipboard = () => {
        if (profile?.business_id) {
            navigator.clipboard.writeText(profile.business_id);
            toast({ title: 'Copied!', description: 'Business ID copied to clipboard.' });
        }
    }

    const getInitials = (name: string | null | undefined) => {
        return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'B';
    };
    
    if (loading) {
        return (
             <div className="flex flex-col gap-4 py-4">
                <div>
                    <Skeleton className="h-8 w-32" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </div>
                <div className="grid md:grid-cols-2 gap-8 items-start">
                    <Card><CardHeader><Skeleton className="h-6 w-48" /></CardHeader><CardContent className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /></CardContent></Card>
                    <Card><CardHeader><Skeleton className="h-6 w-48" /></CardHeader><CardContent className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></CardContent></Card>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4 py-4">
            <div>
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="text-muted-foreground">Manage your account and application settings.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Business Information</CardTitle>
                        <CardDescription>Update your business name, logo, and other details.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="business-name">Business Name</Label>
                            <Input id="business-name" placeholder="Enter your business name" value={profile?.business_name || ''} onChange={(e) => setProfile(p => p ? {...p, business_name: e.target.value} : null)} />
                        </div>
                        <div className="relative space-y-2">
                            <Label htmlFor="business-id">Business ID</Label>
                            <Input id="business-id" readOnly value={profile?.business_id || 'N/A'} className="pr-10" />
                            <Button variant="ghost" size="icon" className="absolute right-1 top-7 h-8 w-8" onClick={handleCopyToClipboard}>
                                <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="space-y-2">
                            <Label>Business Logo</Label>
                            <div className="flex items-center gap-4">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src={profile?.image_url || undefined} alt="Business Logo" />
                                    <AvatarFallback>{getInitials(profile?.business_name)}</AvatarFallback>
                                </Avatar>
                                <Button variant="outline" asChild>
                                    <label htmlFor="logo-upload" className="cursor-pointer">
                                        <Upload className="mr-2 h-4 w-4" />
                                        Upload Logo
                                        <input id="logo-upload" type="file" className="sr-only" />
                                    </label>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Contact & Security</CardTitle>
                        <CardDescription>Manage your contact details and password.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" placeholder="+254 712 345678" value={profile?.phone_number || ''} onChange={(e) => setProfile(p => p ? {...p, phone_number: e.target.value} : null)}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" readOnly disabled value={profile?.email || ''} />
                        </div>

                        <hr className="my-6" />

                        <div className="space-y-2">
                            <Label htmlFor="current-password">Current Password</Label>
                            <Input id="current-password" type="password" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new-password">New Password</Label>
                            <Input id="new-password" type="password" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm-password">Confirm New Password</Label>
                            <Input id="confirm-password" type="password" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end mt-4">
                <Button onClick={handleSaveChanges}>Save Changes</Button>
            </div>
        </div>
    );
}
