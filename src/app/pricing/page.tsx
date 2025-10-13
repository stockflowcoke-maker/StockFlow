
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';
import Link from 'next/link';

const includedFeatures = [
    'Unlimited Product Inventory',
    'Unlimited Sales Tracking',
    'AI-Powered Analytics',
    'Staff Accounts',
    'Daily Reports',
    'Low-Stock Alerts',
    'Secure Cloud Backup',
    'Offline Mode',
];

export default function PricingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-muted/40">
             <main className="flex-1 flex flex-col items-center justify-center">
                <div className="container px-4 md:px-6 text-center py-20 md:py-32">
                    <div className="max-w-2xl mx-auto">
                        <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                            Simple, Transparent Pricing
                        </h1>
                        <p className="mt-4 text-lg text-muted-foreground md:text-xl">
                            Start with a full-featured free month. No contracts, no hidden fees.
                        </p>
                    </div>

                    <div className="max-w-md mx-auto mt-12">
                        <Card className="shadow-lg">
                            <CardHeader className="text-left">
                                <CardTitle className="text-2xl font-headline">StockFlow Pro</CardTitle>
                                <CardDescription>All features included. One simple plan.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="text-left">
                                     <p className="text-5xl font-bold">KES 5,000</p>
                                     <p className="text-muted-foreground">per month, after your free trial</p>
                                </div>
                                <div className="space-y-3 text-left">
                                    <p className="font-semibold">EVERYTHING INCLUDED:</p>
                                    <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                                        {includedFeatures.map(feature => (
                                            <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Check className="h-4 w-4 text-primary" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button asChild size="lg" className="w-full">
                                    <Link href="/signup">Start Your 1-Month Free Trial</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                     <p className="mt-8 text-sm text-muted-foreground">
                        Have questions? Contact our support team.
                    </p>
                </div>
             </main>
              <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-background">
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
