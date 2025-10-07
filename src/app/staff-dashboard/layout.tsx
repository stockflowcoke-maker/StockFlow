
'use client';

import * as React from 'react';
import {
  Home,
  ShoppingCart,
  Settings,
  Package,
  Bell,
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
import { useToast } from '@/hooks/use-toast';

const menuItems = [
  { href: '/staff-dashboard', label: 'Dashboard', icon: Home },
  { href: '/staff-dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/staff-dashboard/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/staff-dashboard/notifications', label: 'Notifications', icon: Bell },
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
    return email ? email.charAt(0).toUpperCase() : 'S';
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src="https://picsum.photos/seed/3/40/40" alt="User avatar" />
            <AvatarFallback>{user ? getInitials(user.email) : 'S'}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user?.user_metadata?.full_name || 'Staff Member'}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Header() {
    const { isMobile } = useSidebar();
    const pathname = usePathname();

    const getPageTitle = () => {
        const path = pathname.split('/').pop()?.replace('-', ' ');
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
                 <UserNav />
            </div>
      </header>
    )
}

export default function StaffDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { toast } = useToast();
  const [businessProfile, setBusinessProfile] = React.useState<{business_name: string | null, image_url: string | null} | null>(null);
  const supabase = createClient();

  React.useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if(user) {
        // Staff's profile
        const { data: staffProfile, error: staffError } = await supabase
            .from('profiles')
            .select('manager_id')
            .eq('id', user.id)
            .single();

        if (staffError || !staffProfile || !staffProfile.manager_id) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not identify your manager.' });
            return;
        }

        // Manager's profile to get business name and logo
        const { data: managerProfile, error: managerError } = await supabase
            .from('profiles')
            .select('business_name, image_url')
            .eq('id', staffProfile.manager_id)
            .single();

        if (managerError || !managerProfile) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch business information.' });
        } else {
            setBusinessProfile(managerProfile);
        }
      }
    }
    fetchProfile();
  }, [supabase, toast]);
  
  const getInitials = (name: string | null | undefined) => {
    return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'B';
  };

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarHeader>
          <Link href="/staff-dashboard" className="flex items-center gap-2 p-2">
            <Avatar className="h-10 w-10">
                <AvatarImage src={businessProfile?.image_url || undefined} alt="Business Logo" />
                <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                  {getInitials(businessProfile?.business_name)}
                </AvatarFallback>
            </Avatar>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-lg font-bold font-headline text-sidebar-foreground">
                    {businessProfile?.business_name || 'Business'}
                </span>
                <span className="text-xs text-muted-foreground">Staff Portal</span>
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
                    isActive={pathname.startsWith(item.href) && (item.href !== '/staff-dashboard' || pathname === item.href)}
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
                     <Link href="/staff-dashboard/settings" passHref>
                        <SidebarMenuButton
                            variant="default"
                            size="lg"
                            disabled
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
        <Header />
        <main className="flex-1 p-4 sm:px-6 sm:py-4 bg-muted/40">{children}</main>
      </div>
    </SidebarProvider>
  );
}
