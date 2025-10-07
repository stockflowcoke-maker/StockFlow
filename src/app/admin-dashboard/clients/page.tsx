
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { ClientsTable } from './clients-table';

const mockClients = [
    {
        id: '1',
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+254 712 345 678',
        status: 'active' as const,
        lastOrder: '2024-05-15',
    },
    {
        id: '2',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+254 722 987 654',
        status: 'active' as const,
        lastOrder: '2024-05-20',
    },
    {
        id: '3',
        name: 'Peter Jones',
        email: 'peter.jones@example.com',
        phone: '+254 733 112 233',
        status: 'inactive' as const,
        lastOrder: '2023-11-10',
    },
];


export default function ClientsPage() {
    return (
        <div className="flex flex-col gap-4 py-4">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Clients</h1>
                    <p className="text-muted-foreground">Manage your customer database.</p>
                </div>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Client
                </Button>
            </div>
            <ClientsTable data={mockClients} />
        </div>
    )
}
