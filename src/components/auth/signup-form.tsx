"use client";

import { useActionState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signupAction } from "@/app/signup/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Package, AlertCircle, Loader2 } from "lucide-react";

function SubmitButton() {
  const [isPending, startTransition] = useTransition();
  
  // We can't use useFormStatus here as it doesn't work with useActionState's pending state directly.
  // We can use a transition to manage the pending state if needed, but for now a simple button works.
  // For a better UX, we'd use react-hook-form with a resolver.
  // To keep it simple, we'll just show a loading state on the button.

  return (
    <Button type="submit" className="w-full" aria-disabled={isPending}>
      {isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Creating Account...
        </>
      ) : (
        "Create Account"
      )}
    </Button>
  );
}

export default function SignupForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(signupAction, null);

  useEffect(() => {
    if (state?.status === "success") {
      // Use router.push for client-side navigation to prevent server-side redirect conflicts.
      router.push("/admin-dashboard");
    }
  }, [state, router]);

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto h-12 w-12 text-primary">
          <Package className="h-12 w-12" />
        </div>
        <CardTitle className="mt-6 text-2xl font-headline tracking-tight">
          Create Your StockFlow Account
        </CardTitle>
        <CardDescription className="mt-2 text-sm">
          Get instant access to your dashboard.
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
            {state?.status === 'error' && (
                 <div className="flex items-start space-x-3 rounded-lg border bg-destructive/10 border-destructive/20 text-destructive p-4 text-sm">
                    <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 space-y-1">
                        <p className="font-medium">{state.message}</p>
                    </div>
                </div>
            )}
             {state?.status === "success" && (
              <div className="flex items-start space-x-3 rounded-lg border bg-green-500/10 border-green-500/20 text-green-700 p-4 text-sm">
                <Loader2 className="h-5 w-5 mt-0.5 flex-shrink-0 animate-spin" />
                <div className="flex-1 space-y-1">
                  <p className="font-medium">{state.message}</p>
                </div>
              </div>
            )}
            <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" placeholder="John Doe" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input id="businessName" name="businessName" placeholder="My Awesome Store" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input id="phoneNumber" name="phoneNumber" type="tel" placeholder="+1 234 567 890" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>
            <Button type="submit" className="w-full">Create Account</Button>
        </CardContent>
        <CardFooter>
            <p className="text-center text-sm text-muted-foreground w-full">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Login
              </Link>
            </p>
        </CardFooter>
      </form>
    </Card>
  );
}
