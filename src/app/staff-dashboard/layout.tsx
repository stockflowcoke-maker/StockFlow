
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
import { useToast } from '@/hooks/use-toast';
import { type Profile } from '@/lib/database.types';

const menuItems = [
  { href: '/staff-dashboard', label: 'Dashboard', icon: Home },
  { href: '/staff-dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/staff-dashboard/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/staff-dashboard/notifications', label: 'Notifications', icon: Bell },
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
    router.push('/staff-login');
  };

  const getInitials = (email: string | undefined) => {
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
  const [businessProfile, setBusinessProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const supabase = createClient();
  const router = useRouter();


  React.useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!session) {
          router.push('/staff-login');
          return;
        }

        // Staff's profile
        const { data: staffProfile, error: staffError } = await supabase
            .from('profiles')
            .select('manager_id, role, status')
            .eq('id', session.user.id)
            .single();

        if (staffError || !staffProfile) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch your profile.' });
            await supabase.auth.signOut();
            router.push('/staff-login');
            return;
        }

        const isStaff = staffProfile.role === 'staff' || staffProfile.role === 'cashier' || staffProfile.role === 'stock_manager';

        if (!isStaff || staffProfile.status !== 'active') {
            toast({ variant: 'destructive', title: 'Access Denied', description: 'Your account is not an active staff account.' });
            await supabase.auth.signOut();
            router.push('/staff-login');
            return;
        }

        if (!staffProfile.manager_id) {
             toast({ variant: 'destructive', title: 'Error', description: 'Your account is not linked to a manager.' });
            await supabase.auth.signOut();
            router.push('/staff-login');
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
            // @ts-ignore
            setBusinessProfile(managerProfile);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase, router, toast]);

  
  const getInitials = (name: string | null | undefined) => {
    return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'B';
  };

  if (loading) {
     return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Package className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading staff portal...</p>
        </div>
      </div>
    );
  }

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
      </Sidebar>
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-4 sm:px-6 sm:py-4 bg-muted/40">{children}</main>
      </div>
    </SidebarProvider>
  );
}

    