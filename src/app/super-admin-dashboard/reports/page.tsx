
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Users, AlertTriangle, LogIn, Headset, Download } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

const mockAuditLogs = [
    { id: '1', user: 'Jane Doe (Staff)', business: 'Gadget Galaxy', action: 'Processed Sale #5124', timestamp: '2023-11-01 10:15 AM', status: 'Completed' },
    { id: '2', user: 'John Smith (Admin)', business: 'The Corner Store', action: 'Added new product: Organic Apples', timestamp: '2023-11-01 09:45 AM', status: 'Completed' },
    { id: '3', user: 'support@stockflow.com', business: 'System-Wide', action: 'Applied security patch v1.2.3', timestamp: '2023-11-01 08:00 AM', status: 'Completed' },
    { id: '4', user: 'Peter Pan (Staff)', business: 'Book Nook', action: 'Attempted to edit price for "The Great Gatsby"', timestamp: '2023-10-31 04:30 PM', status: 'Denied' },
];

const mockSystemErrors = [
    { id: 'err1', type: 'Database Connection', business: 'Gadget Galaxy', user: 'Jane Doe', timestamp: '2023-10-31 02:00 PM', status: 'Resolved' },
    { id: 'err2', type: 'POS Timeout', business: 'The Corner Store', user: 'John Smith', timestamp: '2023-11-01 10:20 AM', status: 'Pending' },
];

const mockSupportRequests = [
    { id: 'sup1', business: 'Book Nook', user: 'Peter Pan', issue: 'Cannot scan certain ISBNs.', timestamp: '2023-10-30 11:00 AM', status: 'In Progress' },
    { id: 'sup2', business: 'Gadget Galaxy', user: 'Jane Doe', issue: 'How do I export my monthly sales?', timestamp: '2023-11-01 09:00 AM', status: 'Pending' },
];

export default function ReportsPage() {
    return (
        <div className="flex flex-col gap-6 py-4">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">System Reports & Audits</h1>
                    <p className="text-muted-foreground">Monitor system-wide activity, usage, and errors.</p>
                </div>
                <div className="flex items-center gap-2">
                    <DateRangePicker />
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Logins (24h)</CardTitle>
                        <LogIn className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">1,254</div>
                        <p className="text-xs text-muted-foreground">+5.2% from last day</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">System Errors (24h)</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-destructive">1</div>
                        <p className="text-xs text-muted-foreground">From 1 business</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">182</div>
                        <p className="text-xs text-muted-foreground">Currently online</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Support Requests</CardTitle>
                        <Headset className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2</div>
                        <p className="text-xs text-muted-foreground">Oldest is 2 days</p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="audit">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="audit">Audit Logs</TabsTrigger>
                    <TabsTrigger value="errors">System Errors</TabsTrigger>
                    <TabsTrigger value="support">Support Requests</TabsTrigger>
                </TabsList>
                <TabsContent value="audit">
                    <Card>
                        <CardHeader>
                            <CardTitle>User Activity Audit Log</CardTitle>
                            <CardDescription>A record of all actions performed across the system.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>User / Role</TableHead>
                                        <TableHead>Business</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockAuditLogs.map(log => (
                                        <TableRow key={log.id}>
                                            <TableCell className="font-medium">{log.user}</TableCell>
                                            <TableCell>{log.business}</TableCell>
                                            <TableCell>{log.action}</TableCell>
                                            <TableCell>{log.timestamp}</TableCell>
                                            <TableCell>
                                                <Badge variant={log.status === 'Completed' ? 'success' : 'destructive'}>{log.status}</Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="errors">
                     <Card>
                        <CardHeader>
                            <CardTitle>System Error Logs</CardTitle>
                            <CardDescription>Automatically detected system failures and errors.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Error Type</TableHead>
                                        <TableHead>Business</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockSystemErrors.map(error => (
                                        <TableRow key={error.id}>
                                            <TableCell className="font-medium">{error.type}</TableCell>
                                            <TableCell>{error.business}</TableCell>
                                            <TableCell>{error.user}</TableCell>
                                            <TableCell>{error.timestamp}</TableCell>
                                            <TableCell>
                                                <Badge variant={error.status === 'Resolved' ? 'success' : 'warning'}>{error.status}</Badge>
                                            </TableCell>
                                            <TableCell><Button variant="outline" size="sm">View Details</Button></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="support">
                     <Card>
                        <CardHeader>
                            <CardTitle>Pending Support Requests</CardTitle>
                            <CardDescription>Users who have requested assistance.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Business</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Issue</TableHead>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {mockSupportRequests.map(req => (
                                        <TableRow key={req.id}>
                                            <TableCell className="font-medium">{req.business}</TableCell>
                                            <TableCell>{req.user}</TableCell>
                                            <TableCell className="max-w-xs truncate">{req.issue}</TableCell>
                                            <TableCell>{req.timestamp}</TableCell>
                                            <TableCell>
                                                <Badge variant={req.status === 'Pending' ? 'warning' : 'default'}>{req.status}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button variant="outline" size="sm">Respond</Button>
                                                    <Button variant="secondary" size="sm">Resolve</Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
