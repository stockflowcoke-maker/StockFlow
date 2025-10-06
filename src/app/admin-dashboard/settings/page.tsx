
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Upload } from 'lucide-react';

export default function SettingsPage() {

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
                        <CardDescription>Update your business name, logo, and description.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="business-name">Business Name</Label>
                            <Input id="business-name" placeholder="Enter your business name" defaultValue="The Corner Store" />
                        </div>
                        <div className="space-y-2">
                            <Label>Business Logo</Label>
                            <div className="flex items-center gap-4">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src="/placeholder.svg" alt="Business Logo" />
                                    <AvatarFallback>CS</AvatarFallback>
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
                        <div className="space-y-2">
                            <Label htmlFor="description">Business Description</Label>
                            <Textarea id="description" placeholder="A short description of your business." rows={4} defaultValue="Your friendly neighborhood general store." />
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
                            <Input id="phone" type="tel" placeholder="+254 712 345678" defaultValue="+254 712 345678" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" readOnly disabled value="admin@example.com" />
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
                <Button>Save Changes</Button>
            </div>
        </div>
    );
}
