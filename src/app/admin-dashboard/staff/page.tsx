
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { StaffTable, type StaffProfile } from './staff-table';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { StaffForm } from '@/components/staff/staff-form';
import { type StaffFormValues } from '@/components/staff/staff-form';
import { createStaffInvitation } from './actions';


export default function StaffPage() {
    const [staff, setStaff] = useState<StaffProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<StaffProfile | null>(null);
    const supabase = createClient();
    const { toast } = useToast();

    const fetchStaff = useCallback(async () => {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            toast({ variant: 'destructive', title: 'Not authenticated' });
            setLoading(false);
            return;
        }

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('manager_id', user.id);

        if (error) {
            toast({ variant: 'destructive', title: 'Error fetching staff', description: error.message });
        } else {
            setStaff(data || []);
        }
        setLoading(false);
    }, [supabase, toast]);

    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    const handleAddNew = () => {
        setEditingStaff(null);
        setIsFormOpen(true);
    };

    const handleEdit = (staffMember: StaffProfile) => {
        setEditingStaff(staffMember);
        setIsFormOpen(true);
    };

    const handleDeactivate = async (staffId: string) => {
        const { error } = await supabase
            .from('profiles')
            .update({ status: 'rejected' })
            .eq('id', staffId);

        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: `Failed to deactivate staff member: ${error.message}`});
        } else {
            toast({ title: 'Success', description: 'Staff member has been deactivated.' });
            fetchStaff();
        }
    };

    const handleFormSave = async (values: StaffFormValues) => {
        if (editingStaff) {
             // Logic for updating staff roles
            const { error } = await supabase.from('profiles').update({ role: values.role }).eq('id', editingStaff.id);
            if (error) {
                 toast({ variant: 'destructive', title: 'Error updating role', description: error.message });
            } else {
                 toast({ title: 'Success', description: 'Staff role updated.' });
                 setIsFormOpen(false);
                 setEditingStaff(null);
                 fetchStaff();
            }
        } else {
            // Logic for inviting a new staff member
            const result = await createStaffInvitation(values);
            toast({
                title: result.success ? 'Success' : 'Error',
                description: result.message,
                variant: result.success ? 'default' : 'destructive',
            });
            if (result.success) {
                setIsFormOpen(false);
            }
        }
    };
    
    return (
        <div className="flex flex-col gap-4 py-4">
             <StaffForm
                isOpen={isFormOpen}
                onOpenChange={setIsFormOpen}
                onSave={handleFormSave}
                staffMember={editingStaff}
            />
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Staff Management</h1>
                    <p className="text-muted-foreground">Invite and manage your staff members.</p>
                </div>
                <Button onClick={handleAddNew}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Staff
                </Button>
            </div>
            <StaffTable 
                data={staff} 
                onEdit={handleEdit} 
                onDeactivate={handleDeactivate} 
                loading={loading}
            />
        </div>
    )
}
