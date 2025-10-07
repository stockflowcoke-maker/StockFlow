

'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

const mockClients = [
    { id: '1', name: 'The Corner Store' },
    { id: '2', name: 'Gadget Galaxy' },
    { id: '3', name: 'Book Nook' },
]

const mockAnnouncements = [
    { id: '1', title: 'Scheduled Maintenance', date: '2023-10-28', target: 'All Clients', status: 'Sent' },
    { id: '2', title: 'New Feature: AI Insights', date: '2023-10-25', target: 'Gadget Galaxy, Book Nook', status: 'Sent' },
    { id: '3', title: 'Holiday Hours', date: '2023-12-20', target: 'All Clients', status: 'Scheduled' },
];


export default function AnnouncementsPage() {

    return (
        <div className="flex flex-col gap-4 py-4">
            <div>
                <h1 className="text-2xl font-bold">Announcements</h1>
                <p className="text-muted-foreground">Create and manage announcements for your clients.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 items-start">
                <Card>
                    <CardHeader>
                        <CardTitle>Create Announcement</CardTitle>
                        <CardDescription>Compose a message to send to your clients.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" placeholder="Enter announcement title" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="message">Message</Label>
                            <Textarea id="message" placeholder="Your message here..." rows={6} />
                        </div>
                        <div className="space-y-4">
                            <Label>Target Clients</Label>
                            <RadioGroup defaultValue="all" className="flex gap-4">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="all" id="all" />
                                    <Label htmlFor="all">All Clients</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="specific" id="specific" />
                                    <Label htmlFor="specific">Specific Clients</Label>
                                </div>
                            </RadioGroup>
                             <div className="space-y-2 rounded-md border p-4 max-h-40 overflow-y-auto">
                                {mockClients.map(client => (
                                    <div key={client.id} className="flex items-center space-x-2">
                                        <Checkbox id={`client-${client.id}`} />
                                        <Label htmlFor={`client-${client.id}`}>{client.name}</Label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-between items-center gap-4">
                            <Button variant="outline">Schedule for Later</Button>
                            <Button>Send Announcement</Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>History</CardTitle>
                        <CardDescription>A log of all past and scheduled announcements.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Target</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mockAnnouncements.map(announcement => (
                                    <TableRow key={announcement.id}>
                                        <TableCell className="font-medium">{announcement.title}</TableCell>
                                        <TableCell>{announcement.date}</TableCell>
                                        <TableCell>{announcement.target}</TableCell>
                                        <TableCell>
                                            <Badge variant={announcement.status === 'Sent' ? 'success' : 'warning'}>
                                                {announcement.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
