
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "@/app/login/actions";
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
import { Package, AlertCircle, Loader2, CheckCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";


function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Login"}
    </Button>
  );
}

function GoogleSignInButton() {
  const supabase = createClient();
  const handleGoogleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      }
    });
  }
  return (
    <Button variant="outline" type="button" className="w-full" onClick={handleGoogleSignIn}>
        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 172.9 56.6l-66.8 64.9C314.6 95.6 282.7 80 248 80c-73.2 0-132.3 59.2-132.3 132S174.8 344 248 344c41.1 0 71.7-16.6 98.3-42.5 21.6-20.9 33.3-51.5 33.3-81.8H248v-68h239.5c4.7 25.3 7.5 52.1 7.5 80.8z"></path></svg>
        Continue with Google
    </Button>
  )
}

function StatusAlert({
  status,
  message,
}: {
  status: "error" | "success" | "rejected" | null;
  message: string | null;
}) {
  if (!status || !message) return null;

  const isError = status === "error" || status === "rejected";
  const isSuccess = status === "success";

  return (
    <div
      className={`flex items-start space-x-3 rounded-lg border p-4 text-sm ${
        isError ? "bg-destructive/10 border-destructive/20 text-destructive" : ""
      } ${
        isSuccess ? "bg-green-100 border-green-200 text-green-800" : ""
      }`}
    >
      {isError && <AlertCircle className="h-5 w-5 flex-shrink-0" />}
      {isSuccess && <CheckCircle className="h-5 w-5 flex-shrink-0" />}
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

function LoginFormContent() {
  const [state, formAction] = useActionState(login, null);
  const searchParams = useSearchParams();
  const confirmationMessage = searchParams.get('message');
  const errorMessage = searchParams.get('error');


  return (
    <div className="flex min-h-full flex-col justify-center items-center px-6 py-12 lg:px-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 text-primary">
                <Package className="h-12 w-12" />
            </div>
            <CardTitle className="mt-6 text-2xl font-headline tracking-tight">
              StockFlow
            </CardTitle>
            <CardDescription className="mt-2 text-sm">
              Smart Inventory Management for Business Owners
            </CardDescription>
          </CardHeader>

          <form action={formAction}>
            <CardContent className="space-y-4">
              {confirmationMessage && <StatusAlert status="success" message={confirmationMessage} />}
              {errorMessage && <StatusAlert status="error" message={errorMessage} />}
              {state && <StatusAlert status={state.status} message={state.message} />}

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@mybusiness.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link href="/forgot-password"
                        className="text-sm font-medium text-primary hover:underline">
                        Forgot password?
                    </Link>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div>
                <LoginButton />
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>
              
              <GoogleSignInButton />

            </CardContent>
          </form>

          <CardFooter className="flex flex-col items-center justify-center text-sm gap-4">
             <p className="text-muted-foreground">
              Are you a staff member?{" "}
              <Link href="/staff-login" className="font-semibold text-primary hover:underline">
                Login Here
              </Link>
            </p>
            <Separator className="w-full" />
            <p className="text-muted-foreground">
              Don’t have an account?{" "}
              <Link href="/signup" className="font-semibold text-primary hover:underline">
                Register Your Business
              </Link>
            </p>
            <p className="text-muted-foreground pt-2">
               <Link href="/" className="font-semibold text-primary hover:underline">
                Back to Home
              </Link>
            </p>
          </CardFooter>
        </Card>
    </div>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginFormContent />
    </Suspense>
  )
}
