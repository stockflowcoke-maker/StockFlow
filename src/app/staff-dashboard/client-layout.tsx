
'use client';

import * as React from 'react';
import {
  Home,
  ShoppingCart,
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
import { type Profile } from '@/lib/database.types';
import { useToast } from '@/hooks/use-toast';

const menuItems = [
  { href: '/staff-dashboard', label: 'Dashboard', icon: Home },
  { href: '/staff-dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/staff-dashboard/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/staff-dashboard/notifications', label: 'Notifications', icon: Bell },
];

function UserNav({ userProfile }: { userProfile: Profile }) {
  const supabase = createClient();
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/staff-login');
  };

  const getInitials = (email: string | null | undefined) => {
    return email ? email.charAt(0).toUpperCase() : 'S';
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={userProfile.image_url || undefined} alt="User avatar" />
            <AvatarFallback>{getInitials(userProfile.email)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{userProfile.full_name || 'Staff Member'}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {userProfile.email}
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

function Header({ userProfile }: { userProfile: Profile }) {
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
                 <UserNav userProfile={userProfile} />
            </div>
      </header>
    )
}

export default function StaffDashboardClientLayout({
  children,
  userProfile,
  businessProfile,
}: {
  children: React.ReactNode;
  userProfile: Profile;
  businessProfile: Partial<Profile> | null;
}) {
  const pathname = usePathname();
  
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
      </Sidebar>
      <div className="flex-1 flex flex-col">
        <Header userProfile={userProfile} />
        <main className="flex-1 p-4 sm:px-6 sm:py-4 bg-muted/40">{children}</main>
      </div>
    </SidebarProvider>
  );
}
