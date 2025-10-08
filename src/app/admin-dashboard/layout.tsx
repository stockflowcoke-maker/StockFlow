
'use client';

import * as React from 'react';
import {
  Package,
  Home,
  ShoppingCart,
  Users,
  LineChart,
  Settings,
  Bell,
  Search,
  PlusCircle,
  Contact,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { createClient } from '@/lib/supabase/client';
import { AiChat } from '@/components/ai/ai-chat';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { InventoryForm } from '@/components/inventory/inventory-form';
import { Product } from '@/components/inventory/inventory-table';
import { type Profile } from '@/lib/database.types';
import { Skeleton } from '@/components/ui/skeleton';

const menuItems = [
  { href: '/admin-dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin-dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/admin-dashboard/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/admin-dashboard/staff', label: 'Staff', icon: Users },
  { href: '/admin-dashboard/reports', label: 'Reports', icon: LineChart },
];

function UserNav() {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = React.useState<any>(null);

  React.useEffect(() => {
    const fetchUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
    }
    fetchUser();
  }, [supabase.auth]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const getInitials = (email: string | undefined) => {
    return email ? email.charAt(0).toUpperCase() : 'A';
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user?.user_metadata?.avatar_url} alt="User avatar" />
            <AvatarFallback>{getInitials(user?.email)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user?.user_metadata?.full_name || 'Admin'}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <Link href="/admin-dashboard/settings">
            <DropdownMenuItem>
                Profile
            </DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Header({ onAddNew }: { onAddNew: () => void; }) {
    const { isMobile } = useSidebar();
    const pathname = usePathname();

    const getPageTitle = () => {
        if (pathname === '/admin-dashboard') return 'Dashboard';
        const path = pathname.split('/').pop()?.replace('-', ' ');
        return path ? path.charAt(0).toUpperCase() + path.slice(1) : 'Dashboard';
    }


    return (
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
            <div className="flex items-center gap-2">
                {isMobile && <SidebarTrigger />}
                <div className="hidden md:flex items-center gap-2 text-lg font-semibold">
                    <span>{`Home / ${getPageTitle()}`}</span>
                </div>
            </div>
            
            <div className="flex flex-1 items-center justify-end gap-4">
                 <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        type="search" 
                        placeholder="Search products..." 
                        className="pl-10"
                    />
                 </div>
                 {pathname.includes('/inventory') && (
                    <Button onClick={onAddNew} variant="default">
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                    </Button>
                 )}
                 <UserNav />
            </div>
      </header>
    )
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const supabase = createClient();
  const router = useRouter();


  React.useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!session) {
          router.push('/login');
          return;
        }

        const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
        
        if (profileError || !profileData) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch your profile. Please log in again.' });
            await supabase.auth.signOut();
            router.push('/login');
            return;
        }
        
        if (profileData.role !== 'admin') {
            toast({ variant: 'destructive', title: 'Access Denied', description: 'You do not have permission to view this page.' });
            await supabase.auth.signOut();
            router.push('/login');
            return;
        }

        setProfile(profileData);
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase, router, toast]);

    const handleFormSave = async (values: Omit<Product, 'id' | 'created_at' | 'user_id'>) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            toast({ variant: 'destructive', title: 'Not authenticated'});
            return;
        };

        if (editingProduct) {
            const { error } = await supabase
                .from('products')
                .update({ ...values })
                .eq('id', editingProduct.id)
            
            if (error) {
                toast({ variant: 'destructive', title: 'Error updating product', description: error.message });
            } else {
                toast({ title: 'Success', description: 'Product updated successfully.' });
            }
        } else {
            const { error } = await supabase
                .from('products')
                .insert([{ ...values, user_id: user.id }])

            if (error) {
                toast({ variant: 'destructive', title: 'Error adding product', description: error.message });
            } else {
                toast({ title: 'Success', description: 'Product added successfully.' });
            }
        }
        
        setIsFormOpen(false);
        setEditingProduct(null);
        // This is a simple way to refresh data. For a more sophisticated app, you might use a state management library.
        window.location.reload(); 
    };
  
  const getInitials = (name: string | null | undefined) => {
    return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'B';
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  }

  const handleBarcodeScan = async (barcode: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('barcode', barcode)
        .eq('user_id', user.id)
        .single();
    
    if (data) {
        toast({ title: 'Product Found', description: `Loaded details for ${data.name}.` });
        setEditingProduct(data);
        return data as Product;
    }
    if (error && error.code !== 'PGRST116') { // Ignore 'No rows found' which is expected
        toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch item by barcode.' });
    } else {
        toast({ title: 'New Barcode', description: 'No existing product found. You can add it now.' });
        setEditingProduct(null); // Clear form for new product
    }
    return null;
  }
  
  if (loading) {
     return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Package className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarHeader>
          <Link href="/admin-dashboard" className="flex items-center gap-2 p-2">
            <Avatar className="h-10 w-10">
                <AvatarImage src={profile?.image_url || undefined} alt="Business Logo" />
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                  {getInitials(profile?.business_name)}
                </AvatarFallback>
            </Avatar>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-lg font-bold font-headline text-sidebar-foreground">
                    {profile?.business_name || 'My Business'}
                </span>
            </div>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <Link href={item.href} passHref>
                  <SidebarMenuButton
                    variant="default"
                    size="lg"
                    isActive={pathname.startsWith(item.href) && (item.href !== '/admin-dashboard' || pathname === item.href)}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
             <SidebarMenuItem>
                  <Link href="/admin-dashboard/notifications" passHref>
                    <SidebarMenuButton
                      variant="default"
                      size="lg"
                      isActive={pathname === "/admin-dashboard/notifications"}
                      tooltip={"Notifications"}
                    >
                      <Bell />
                       <span className="group-data-[collapsible=icon]:hidden">Notifications</span>
                    </SidebarMenuButton>
                  </Link>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <SidebarMenu>
                <SidebarMenuItem>
                    <Link href="/admin-dashboard/settings">
                        <SidebarMenuButton
                             variant="default"
                             size="lg"
                             isActive={pathname === "/admin-dashboard/settings"}
                             tooltip="Settings"
                        >
                            <Settings />
                            <span className="group-data-[collapsible=icon]:hidden">Settings</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
           </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <div className="flex-1 flex flex-col">
        <Header onAddNew={handleAddNew} />
        <main className="flex-1 p-4 sm:px-6 sm:py-4 bg-muted/40">{children}</main>
        <AiChat />
         <InventoryForm
          isOpen={isFormOpen}
          onOpenChange={setIsFormOpen}
          onSave={handleFormSave}
          product={editingProduct}
          onBarcodeScanned={handleBarcodeScan}
        />
      </div>
    </SidebarProvider>
  );
}

    