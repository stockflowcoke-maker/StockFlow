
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
  Plus,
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
import { Input } from '@/components/ui/input';

const menuItems = [
  { href: '/admin-dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin-dashboard/inventory', label: 'Inventory', icon: Package },
  { href: '/admin-dashboard/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/admin-dashboard/clients', label: 'Clients', icon: Users },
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
            <AvatarImage src="/placeholder-user.jpg" alt="User avatar" />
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
        <DropdownMenuItem onClick={handleSignOut}>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Header() {
    const { isMobile } = useSidebar();
    
    // This is a placeholder for the actual add new logic
    const handleAddNew = () => {
        // This should probably trigger a global state or a context to open the form
        console.log("Add new product triggered from header");
    };

    return (
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-primary px-4 md:px-6">
            <div className="flex-1 text-primary-foreground">
                {isMobile && <SidebarTrigger className="text-primary-foreground hover:bg-primary/20 hover:text-primary-foreground" />}
                <div className="hidden md:flex items-center gap-2 text-lg font-semibold">
                    <span>{`Inventory > Ready to Ship`}</span>
                </div>
            </div>
            
            <div className="flex flex-1 items-center justify-end gap-4">
                 <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        type="search" 
                        placeholder="Search..." 
                        className="pl-10 bg-background/80 text-foreground"
                    />
                 </div>
                 <Button onClick={handleAddNew}>
                    <Plus className="mr-2 h-4 w-4" /> New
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

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarHeader>
          <Link href="/admin-dashboard" className="flex items-center gap-2 p-2">
            <Package className="h-8 w-8 text-primary" />
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <Link href={item.href} passHref legacyBehavior>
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
                    <Link href="/admin-dashboard/settings" passHref legacyBehavior>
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
        <Header />
        <main className="flex-1 p-4 sm:px-6 sm:py-4 bg-muted/40">{children}</main>
        <AiChat />
      </div>
    </SidebarProvider>
  );
}
