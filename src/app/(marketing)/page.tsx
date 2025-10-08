
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Bot, Users, Phone, BarChart, Bell, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-24 text-center bg-gray-50">
         <div 
            className="absolute inset-0 bg-cover bg-center opacity-10" 
            style={{backgroundImage: "url('https://images.unsplash.com/photo-1576185452630-6a01be98d3c6?q=80&w=2070&auto=format&fit=crop')"}}
        ></div>
        <div className="container mx-auto px-4 relative">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-headline text-primary">
            Smart Inventory Management for Kenyan Businesses.
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            Track your stock, get real-time alerts, and let AI predict your next restock — all from one easy-to-use dashboard.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="font-bold bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              <Link href="/signup">Start Free Trial</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="font-bold">
              <Link href="#how-it-works">See How It Works</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">No card required. 1-week free trial.</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            🇰🇪 Built locally for Kenyan businesses.
          </div>
        </div>
      </section>

      {/* System Preview Section */}
      <section id="preview" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center">See Your Inventory in Real Time</h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <Image src="https://picsum.photos/seed/dash/600/400" alt="Dashboard Overview" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="dashboard overview"/>
              <h3 className="font-semibold">Track all your products in one dashboard.</h3>
            </div>
             <div className="text-center">
              <Image src="https://picsum.photos/seed/products/600/400" alt="Product List" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="product list"/>
              <h3 className="font-semibold">Get alerts when stock is low.</h3>
            </div>
             <div className="text-center">
              <Image src="https://picsum.photos/seed/alerts/600/400" alt="Low Stock Alerts" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="stock alerts"/>
              <h3 className="font-semibold">Contact suppliers instantly with one click.</h3>
            </div>
             <div className="text-center">
              <Image src="https://picsum.photos/seed/suppliers/600/400" alt="Supplier Contacts" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="supplier contacts"/>
              <h3 className="font-semibold">View reports on your top-selling products.</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Unique Features Section */}
      <section id="features" className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Why Kenyan Businesses Love StockFlow</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">No more guesswork. No more chaos. StockFlow handles it all.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex gap-4">
                <Bell className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Automatic Stock Alerts</h3>
                    <p className="text-muted-foreground">Get instant notifications when inventory runs low.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <Bot className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">AI-Powered Predictions</h3>
                    <p className="text-muted-foreground">The system predicts what to reorder and when.</p>
                </div>
            </div>
             <div className="flex gap-4">
                <Phone className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">One-Click Supplier Contact</h3>
                    <p className="text-muted-foreground">Call or text your supplier directly from the dashboard.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <BarChart className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Simple Reports</h3>
                    <p className="text-muted-foreground">Understand your sales trends and top products easily.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <Users className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Multi-user Access</h3>
                    <p className="text-muted-foreground">Let your staff log updates securely.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <Zap className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Cloud-Based Access</h3>
                    <p className="text-muted-foreground">Use anywhere, anytime, on phone or computer.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <CheckCircle className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Secure & Reliable</h3>
                    <p className="text-muted-foreground">Your data is safe with us, hosted on secure cloud servers.</p>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">3 Simple Steps to Smarter Inventory</h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto font-bold text-2xl">1</div>
              <h3 className="mt-4 text-lg font-semibold">Sign Up</h3>
              <p className="text-muted-foreground">Create your account in minutes.</p>
            </div>
            <div>
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto font-bold text-2xl">2</div>
              <h3 className="mt-4 text-lg font-semibold">Add Products</h3>
              <p className="text-muted-foreground">List your items or upload them from a sheet.</p>
            </div>
            <div>
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto font-bold text-2xl">3</div>
              <h3 className="mt-4 text-lg font-semibold">Automate & Relax</h3>
              <p className="text-muted-foreground">Get alerts, track trends, and let AI guide your next order.</p>
            </div>
          </div>
          <div className="mt-12">
            <Button asChild size="lg" className="font-bold bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              <Link href="/signup">Start Free Trial Now</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center">Affordable Plans for Every Business</h2>
          <p className="text-muted-foreground text-center max-w-xl mx-auto mt-2">All plans include a 1-week free trial. Cancel anytime. No hidden fees.</p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Starter</CardTitle>
                <CardDescription>Basic tracking + low stock alerts</CardDescription>
                <p className="text-4xl font-bold pt-4">Ksh 4,000<span className="text-lg font-medium text-muted-foreground">/month</span></p>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" variant="outline" asChild><Link href="/signup">Get Started Today</Link></Button>
              </CardContent>
            </Card>
            <Card className="border-secondary border-2 relative">
                <div className="absolute -top-4 right-4 bg-secondary text-secondary-foreground px-3 py-1 text-sm font-bold rounded-full">Most Popular</div>
              <CardHeader>
                <CardTitle>Pro</CardTitle>
                <CardDescription>Starter + AI predictions + supplier contact + reports</CardDescription>
                <p className="text-4xl font-bold pt-4">Ksh 10,000<span className="text-lg font-medium text-muted-foreground">/month</span></p>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground" asChild><Link href="/signup">Get Started Today</Link></Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold">Need Help? We’re Here.</h2>
              <p className="text-muted-foreground mt-2">Have a question or need support? We're here to help.</p>
              <div className="mt-8 space-y-4">
                <p className="flex items-center gap-2">Support Email: <a href="mailto:support@stockflow.co.ke" className="font-semibold hover:underline">support@stockflow.co.ke</a></p>
                <p className="flex items-center gap-2">WhatsApp: <span className="font-semibold">+254 712 345 678</span></p>
                 <p className="flex items-center gap-2">Hours: <span className="font-semibold">Mon–Fri, 8AM – 6PM</span></p>
                <p className="font-semibold">Based in Kenya – Serving Kenyan businesses nationwide.</p>
              </div>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Send us a Message</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="Your Name" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="email">Email / Phone</Label>
                        <Input id="email" placeholder="you@example.com" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea id="message" placeholder="How can we help you?" />
                    </div>
                    <Button className="w-full">Send Message</Button>
                </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
