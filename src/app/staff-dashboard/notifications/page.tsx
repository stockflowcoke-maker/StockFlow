
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertTriangle, Bell, CheckCircle } from 'lucide-react';
import React from 'react';

const mockNotifications = [
    {
        id: 1,
        type: 'low_stock',
        title: 'Low Stock Alert',
        description: 'Samsung 42-inch TV is running low. Current stock: 3 units.',
        timestamp: '2 minutes ago',
        read: false,
    },
    {
        id: 2,
        type: 'announcement',
        title: 'System Maintenance',
        description: 'Scheduled maintenance this Friday at 10 PM. Expect brief downtime.',
        timestamp: '1 hour ago',
        read: false,
    },
    {
        id: 3,
        type: 'low_stock',
        title: 'Low Stock Alert',
        description: 'HP LaserJet Printer is running low. Current stock: 5 units.',
        timestamp: '3 hours ago',
        read: true,
    },
    {
        id: 4,
        type: 'success',
        title: 'Inventory Updated',
        description: 'Successfully imported 50 new items from CSV.',
        timestamp: '1 day ago',
        read: true,
    },
];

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
    const [notifications, setNotifications] = React.useState(mockNotifications);

    const markAsRead = (id: number) => {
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
                        {notifications.map((notification, index) => (
                            <div
                                key={notification.id}
                                onClick={() => markAsRead(notification.id)}
                                className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-muted/50 ${
                                    !notification.read ? 'bg-primary/5' : ''
                                } ${index < notifications.length -1 ? 'border-b' : ''}`}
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
                                    <div className="h-2.5 w-2.5 rounded-full bg-primary mt-1.5" />
                                )}
                            </div>
                        ))}
                         {notifications.length === 0 && (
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
