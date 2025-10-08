
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Bell, CheckCircle } from 'lucide-react';
import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { type Product } from '@/components/inventory/inventory-table';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

type Notification = {
    id: string;
    type: 'low_stock' | 'announcement' | 'success';
    title: string;
    description: string;
    timestamp: string;
    read: boolean;
};

const formatDistanceToNow = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
}

const NotificationIcon = ({ type }: { type: string }) => {
    switch(type) {
        case 'low_stock':
            return <AlertTriangle className="h-5 w-5 text-destructive" />;
        case 'announcement':
            return <Bell className="h-5 w-5 text-primary" />;
        case 'success':
            return <CheckCircle className="h-5 w-5 text-success" />;
        default:
            return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();
    const { toast } = useToast();

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            toast({ variant: 'destructive', title: 'Not authenticated' });
            setLoading(false);
            return;
        }

        const { data: profile } = await supabase.from('profiles').select('manager_id').eq('id', user.id).single();
        if (!profile?.manager_id) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not determine business owner.' });
            setLoading(false);
            return;
        }

        const { data: lowStockProducts, error } = await supabase
            .from('products')
            .select('*')
            .eq('user_id', profile.manager_id)
            .lt('current_stock', 10)
            .gt('current_stock', 0);

        if (error) {
            toast({ variant: 'destructive', title: 'Error fetching notifications', description: error.message });
        } else {
            const lowStockNotifications: Notification[] = lowStockProducts.map((p: Product) => ({
                id: p.id,
                type: 'low_stock',
                title: 'Low Stock Alert',
                description: `${p.name} is running low. Current stock: ${p.current_stock} units.`,
                timestamp: formatDistanceToNow(p.created_at), // Using created_at as a proxy
                read: false,
            }));
            setNotifications(lowStockNotifications);
        }

        setLoading(false);

    }, [supabase, toast]);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const markAsRead = (id: string) => {
        setNotifications(
            notifications.map(n => (n.id === id ? { ...n, read: true } : n))
        );
    };

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({...n, read: true})));
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="flex flex-col gap-4 py-4">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Notifications</h1>
                    <p className="text-muted-foreground">
                        You have {unreadCount} unread notifications.
                    </p>
                </div>
                <Button onClick={markAllAsRead} disabled={unreadCount === 0}>
                    Mark all as read
                </Button>
            </div>
            
            <Card>
                <CardContent className="p-0">
                    <div className="flex flex-col">
                        {loading ? (
                            [...Array(3)].map((_, i) => (
                               <div key={i} className="flex items-start gap-4 p-4 border-b">
                                    <Skeleton className="h-6 w-6 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-1/4" />
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-3 w-1/2" />
                                    </div>
                                    <Skeleton className="h-3 w-3 rounded-full" />
                               </div>
                            ))
                        ) : notifications.length > 0 ? (
                            notifications.map((notification, index) => (
                                <Link key={notification.id} href={`/staff-dashboard/inventory/${notification.id}`} passHref>
                                    <div
                                        onClick={() => markAsRead(notification.id)}
                                        className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-muted/50 ${
                                            !notification.read ? 'bg-primary/5' : ''
                                        } ${index < notifications.length - 1 ? 'border-b' : ''}`}
                                    >
                                        <div className={`mt-1 ${!notification.read ? 'opacity-100' : 'opacity-50'}`}>
                                            <NotificationIcon type={notification.type} />
                                        </div>
                                        <div className="flex-1">
                                            <p className={`font-medium ${!notification.read ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                                                {notification.title}
                                            </p>
                                            <p className={`text-sm ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                {notification.description}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {notification.timestamp}
                                            </p>
                                        </div>
                                        {!notification.read && (
                                            <div className="h-2.5 w-2.5 rounded-full bg-primary mt-1.5 shrink-0" />
                                        )}
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="p-10 text-center text-muted-foreground">
                                <Bell className="h-12 w-12 mx-auto mb-2" />
                                You have no notifications.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
