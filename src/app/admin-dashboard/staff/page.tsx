
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { StaffTable } from './staff-table';

const mockStaff = [
    {
        id: '1',
        name: 'Alice Johnson',
        email: 'alice.j@example.com',
        role: 'cashier' as const,
        status: 'active' as const,
        lastLogin: '2024-05-22T10:00:00Z',
    },
    {
        id: '2',
        name: 'Bob Williams',
        email: 'bob.w@example.com',
        role: 'stock_manager' as const,
        status: 'active' as const,
        lastLogin: '2024-05-22T09:30:00Z',
    },
    {
        id: '3',
        name: 'Charlie Brown',
        email: 'charlie.b@example.com',
        role: 'cashier' as const,
        status: 'inactive' as const,
        lastLogin: '2024-04-15T17:00:00Z',
    },
];


export default function StaffPage() {
    return (
        <div className="flex flex-col gap-4 py-4">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Staff Management</h1>
                    <p className="text-muted-foreground">Add, edit, and manage your staff members.</p>
                </div>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Staff
                </Button>
            </div>
            <StaffTable data={mockStaff} />
        </div>
    )
}
