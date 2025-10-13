
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, Package } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <div className="max-w-4xl">
          <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground font-semibold mb-4 shadow-sm">
            Built for Kenyan Businesses.
          </div>
          <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl font-headline bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            Take Control of Your Shop, From Stock to Sales.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
            StockFlow is a powerful, easy-to-use tool for retailers to track inventory, manage sales, and increase profits. It even works offline.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild size="lg" className="shadow-lg">
              <Link href="/signup">
                Start Your 1-Month Free Trial <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="shadow-sm">
              <Link href="/login">Login to Your Dashboard</Link>
            </Button>
          </div>
          <div className="mt-6 text-sm text-muted-foreground">
            Powered by <a href="https://www.theeentity.co.ke/" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-primary">Thee Entity</a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer id="contact" className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 StockFlow. Powered by <a href="https://www.theeentity.co.ke/" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-primary">Thee Entity</a>.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
