
'use client';

import * as React from 'react';
import {
  Package,
  Home,
  Users,
  LineChart,
  Settings,
  BrainCircuit,
  ShieldCheck,
  Megaphone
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
  SidebarInset,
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

const menuItems = [
  { href: '/super-admin-dashboard', label: 'Dashboard', icon: Home },
  { href: '/super-admin-dashboard/clients', label: 'Clients', icon: Users },
  { href: '/super-admin-dashboard/products', label: 'Products', icon: Package },
  { href: '/super-admin-dashboard/reports', label: 'Reports', icon: LineChart },
  { href: '/super-admin-dashboard/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/super-admin-dashboard/ai-insights', label: 'AI Insights', icon: BrainCircuit },
];

function UserNav() {
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src="/placeholder-user.jpg" alt="@shadcn" />
            <AvatarFallback>SA</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">Super Admin</p>
            <p className="text-xs leading-none text-muted-foreground">
              super@example.com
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
    return (
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
            <div className="flex-1">
                {isMobile && <SidebarTrigger />}
            </div>
            <div className="flex flex-1 items-center justify-end gap-4">
                 <UserNav />
            </div>
      </header>
    )
}

export default function SuperAdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
        <Sidebar>
            <SidebarHeader>
                <div className="flex items-center gap-2 p-4">
                    <ShieldCheck className="h-8 w-8 text-primary" />
                    <div className="flex flex-col">
                        <span className="text-lg font-semibold font-headline">StockFlow</span>
                        <span className="text-xs text-muted-foreground">Super Admin</span>
                    </div>
                </div>
            </SidebarHeader>
            <SidebarContent>
            <SidebarMenu>
                {menuItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                    <Link href={item.href} passHref legacyBehavior>
                    <SidebarMenuButton
                        isActive={pathname.startsWith(item.href) && (item.href !== '/super-admin-dashboard' || pathname === '/super-admin-dashboard')}
                        tooltip={item.label}
                    >
                        <item.icon />
                        <span>{item.label}</span>
                    </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
                ))}
            </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
            <SidebarMenu>
                    <SidebarMenuItem>
                        <Link href="/super-admin-dashboard/settings" passHref legacyBehavior>
                            <SidebarMenuButton
                                isActive={pathname === "/super-admin-dashboard/settings"}
                                tooltip="Settings"
                            >
                                <Settings />
                                <span>Settings</span>
                            </SidebarMenuButton>
                        </Link>
                    </SidebarMenuItem>
            </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
        <SidebarInset>
            <Header />
            <main className="flex-1 p-4 sm:px-6 sm:py-0">{children}</main>
            <AiChat />
        </SidebarInset>
    </SidebarProvider>
  );
}
