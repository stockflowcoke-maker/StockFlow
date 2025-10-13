
'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, BarChart, CheckCircle, Package, ScanLine, ShoppingCart, Users } from 'lucide-react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 lg:py-40 bg-gradient-to-b from-background to-muted/40">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-4xl mx-auto">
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
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">How It Works</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  A simple, three-step process to get your inventory under control.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-12 py-12">
              <div className="grid gap-6 md:grid-cols-2 md:items-center">
                <Image
                  src="https://picsum.photos/seed/h1/600/400"
                  alt="Adding products to inventory"
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center"
                  data-ai-hint="add products"
                />
                <div className="flex flex-col justify-center space-y-4">
                  <div className="space-y-2">
                    <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Step 1</div>
                    <h3 className="text-2xl font-bold tracking-tighter">Add Products</h3>
                    <p className="text-muted-foreground">
                      Easily add your products by scanning barcodes or entering details manually. See all your items in one organized place.
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid gap-6 md:grid-cols-2 md:items-center">
                <div className="flex flex-col justify-center space-y-4 md:order-last">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Step 2</div>
                        <h3 className="text-2xl font-bold tracking-tighter">Record Sales</h3>
                        <p className="text-muted-foreground">
                        Use our fast Point-of-Sale interface to quickly record sales. Your stock levels update automatically with every transaction.
                        </p>
                    </div>
                </div>
                <Image
                  src="https://picsum.photos/seed/h2/600/400"
                  alt="Recording a sale"
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center"
                  data-ai-hint="record sales"
                />
              </div>
              <div className="grid gap-6 md:grid-cols-2 md:items-center">
                <Image
                  src="https://picsum.photos/seed/h3/600/400"
                  alt="Viewing analytics and reports"
                  width={600}
                  height={400}
                  className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center"
                  data-ai-hint="analytics report"
                />
                <div className="flex flex-col justify-center space-y-4">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Step 3</div>
                        <h3 className="text-2xl font-bold tracking-tighter">Get Insights</h3>
                        <p className="text-muted-foreground">
                        Access powerful reports to see your top-selling items, profit margins, and overall business performance to make smarter decisions.
                        </p>
                    </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* Features Section */}
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Features Designed for You</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Everything you need to manage your business efficiently.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <Package className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Inventory Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Track stock levels in real-time, get low-stock alerts, and manage your product catalog with ease.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <ShoppingCart className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Point of Sale (POS)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>A fast and intuitive POS system that works on any device and automatically updates your inventory.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <BarChart className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Sales Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Understand your business better with detailed reports on sales, profits, and top-performing products.</p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader>
                  <Users className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Staff Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Create accounts for your staff with specific roles and permissions, and track their sales activity.</p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader>
                  <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
                  <CardTitle>Offline Mode</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Keep your business running even when the internet is down. Your data syncs automatically when you're back online.</p>
                </CardContent>
              </Card>
               <Card>
                <CardHeader>
                  <Image src="/mp-pesa-logo.svg" alt="M-PESA" width={100} height={40} className="mb-2"/>
                  <CardTitle>M-PESA Integration</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Seamlessly accept and track payments with Kenya's most popular mobile money service.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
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
