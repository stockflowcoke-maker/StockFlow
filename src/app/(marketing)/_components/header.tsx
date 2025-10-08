
'use client';

import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Package } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#contact', label: 'Contact' },
];

export function Header() {
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const NavContent = () => (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'text-sm font-medium transition-colors hover:text-primary',
            pathname === link.href ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          {link.label}
        </Link>
      ))}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center gap-2">
          <Package className="h-6 w-6 text-primary" />
          <span className="font-bold font-headline">StockFlow</span>
        </Link>

        {isClient ? (
          isMobile ? (
            <div className="flex-1 flex justify-end">
              <Sheet>
                  <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                          <Menu className="h-6 w-6" />
                          <span className="sr-only">Toggle Menu</span>
                      </Button>
                  </SheetTrigger>
                  <SheetContent side="left">
                      <div className="flex flex-col gap-6 p-6">
                          <Link href="/" className="flex items-center gap-2">
                              <Package className="h-6 w-6 text-primary" />
                              <span className="font-bold font-headline">StockFlow</span>
                          </Link>
                          <nav className="flex flex-col gap-4">
                            <NavContent />
                          </nav>
                          <div className="flex flex-col gap-2 mt-4">
                              <Button asChild variant="outline"><Link href="/login">Login</Link></Button>
                              <Button asChild><Link href="/signup">Sign Up</Link></Button>
                          </div>
                      </div>
                  </SheetContent>
              </Sheet>
            </div>
          ) : (
            <>
              <nav className="hidden md:flex items-center gap-6 text-sm">
                <NavContent />
              </nav>
              <div className="flex flex-1 items-center justify-end gap-2">
                <Button asChild variant="ghost">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Sign Up</Link>
                </Button>
              </div>
            </>
          )
        ) : (
          // Render a placeholder or nothing on the server
          <div className="flex-1" />
        )}
      </div>
    </header>
  );
}
