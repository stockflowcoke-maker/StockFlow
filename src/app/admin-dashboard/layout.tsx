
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
import { usePathname } from 'next/navigation';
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

const menuItems = [
  { href: '/admin-dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin-dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/admin-dashboard/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/admin-dashboard/staff', label: 'Staff', icon: Users },
  { href: '/admin-dashboard/reports', label: 'Reports', icon: LineChart },
  { href: '/admin-dashboard/notifications', label: 'Notifications', icon: Bell },
];

function UserNav() {
  const supabase = createClient();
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
    window.location.href = '/login';
  };

  const getInitials = (email: string) => {
    return email ? email.charAt(0).toUpperCase() : 'A';
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src="https://picsum.photos/seed/1/40/40" alt="User avatar" />
            <AvatarFallback>{user ? getInitials(user.email) : 'A'}</AvatarFallback>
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
        <Link href="/admin-dashboard/settings">
            <DropdownMenuItem>
                Settings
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
        const path = pathname.split('/').pop()?.replace('-', ' ');
        // capitalize
        return path ? path.charAt(0).toUpperCase() + path.slice(1) : 'Dashboard';
    }


    return (
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-primary px-4 md:px-6">
            <div className="flex items-center gap-2">
                {isMobile && <SidebarTrigger className="text-primary-foreground hover:bg-primary/20 hover:text-primary-foreground" />}
                <div className="hidden md:flex items-center gap-2 text-lg font-semibold text-primary-foreground">
                    <span>{`Home / ${getPageTitle()}`}</span>
                </div>
            </div>
            
            <div className="flex flex-1 items-center justify-end gap-4">
                 <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        type="search" 
                        placeholder="Search products..." 
                        className="pl-10 bg-background/80 text-foreground"
                    />
                 </div>
                 <Button onClick={onAddNew} variant="secondary" className="bg-blue-500 hover:bg-blue-600">
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New
                 </Button>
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
  const [profile, setProfile] = React.useState<{business_name: string | null; image_url: string | null} | null>(null);
  const supabase = createClient();

  React.useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if(user) {
        const { data, error } = await supabase
          .from('profiles')
          .select('business_name, image_url')
          .eq('id', user.id)
          .single();
        
        if (error) {
          toast({ variant: 'destructive', title: 'Error fetching profile', description: error.message });
        } else {
          setProfile(data);
        }
      }
    }
    fetchProfile();
  }, [supabase, toast]);

    const handleFormSave = async (values: Omit<Product, 'id' | 'created_at' | 'user_id'>) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        if (editingProduct) {
        const { error } = await supabase
            .from('products')
            .update({
            name: values.name,
            description: values.description,
            category: values.category,
            barcode: values.barcode,
            selling_price: values.selling_price,
            buying_price: values.buying_price,
            current_stock: values.current_stock,
            })
            .eq('id', editingProduct.id)
        
        if (error) {
            toast({ variant: 'destructive', title: 'Error updating product', description: error.message });
        } else {
            toast({ title: 'Success', description: 'Product updated successfully.' });
        }
        } else {
        const { error } = await supabase
            .from('products')
            .insert([{ 
                ...values, 
                user_id: user.id 
            }])

        if (error) {
            toast({ variant: 'destructive', title: 'Error adding product', description: error.message });
        } else {
            toast({ title: 'Success', description: 'Product added successfully.' });
        }
        }
        
        setIsFormOpen(false);
        setEditingProduct(null);
        // Consider a better way to refresh data, e.g. state management or re-fetching in child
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
        return data;
    }
    if (error && error.code !== 'PGRST116') {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch item by barcode.' });
    } else {
        toast({ title: 'New Barcode', description: 'No existing product found with this barcode. You can add it now.' });
        setEditingProduct(null);
    }
    return null;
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
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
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
