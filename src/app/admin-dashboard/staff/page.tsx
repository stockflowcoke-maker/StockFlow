'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { StaffTable, type StaffProfile } from './staff-table';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { StaffForm } from '@/components/staff/staff-form';
import { type StaffFormValues } from '@/components/staff/staff-form';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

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
        // We only handle creation for now. Edit is more complex.
        if (editingStaff) {
             toast({
                title: "Editing Not Implemented",
                description: "You can update the role. Other edits are coming soon.",
            });
            const { error } = await supabase.from('profiles').update({ role: values.role }).eq('id', editingStaff.id);
            if (error) {
                 toast({ variant: 'destructive', title: 'Error', description: error.message });
            } else {
                 toast({ title: 'Success', description: 'Role updated.' });
                 setIsFormOpen(false);
                 setEditingStaff(null);
                 fetchStaff();
            }
            return;
        }

        toast({ variant: 'destructive', title: 'Feature Not Available', description: 'Adding new staff members is currently disabled.' });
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
                    <p className="text-muted-foreground">Manage your staff members.</p>
                </div>
                <div className="flex items-center gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <Button disabled>
                              <PlusCircle className="mr-2 h-4 w-4" />
                              Add Staff
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>This feature is not yet available.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <Badge variant="outline">Coming Soon</Badge>
                </div>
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
