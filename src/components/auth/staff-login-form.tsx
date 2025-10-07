
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { staffLogin } from "@/app/staff-login/actions";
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
import { Package, AlertCircle } from "lucide-react";
import { Separator } from "../ui/separator";

function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" aria-disabled={pending}>
      {pending ? "Logging in..." : "Login"}
    </Button>
  );
}

function StatusAlert({
  status,
  message,
}: {
  status: "error" | "success" | null;
  message: string | null;
}) {
  if (status !== 'error' || !message) return null;

  return (
    <div
      className="flex items-start space-x-3 rounded-lg border bg-destructive/10 border-destructive/20 text-destructive p-4 text-sm"
    >
      <AlertCircle className="h-5 w-5" />
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

export function StaffLoginForm() {
  const [state, formAction] = useActionState(staffLogin, null);

  return (
    <div className="flex min-h-full flex-col justify-center items-center px-6 py-12 lg:px-8">
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 text-primary">
                <Package className="h-12 w-12" />
            </div>
            <CardTitle className="mt-6 text-2xl font-headline tracking-tight">
              Staff Portal
            </CardTitle>
            <CardDescription className="mt-2 text-sm">
              Access your assigned business dashboard
            </CardDescription>
          </CardHeader>

          <form action={formAction}>
            <CardContent className="space-y-6">
              {state && <StatusAlert status={state.status} message={state.message} />}

              <div className="space-y-2">
                <Label htmlFor="businessId">Business ID</Label>
                <Input
                  id="businessId"
                  name="businessId"
                  type="text"
                  placeholder="Enter the ID provided by your manager"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Your Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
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
            </CardContent>
          </form>

          <CardFooter className="flex flex-col items-center justify-center text-sm space-y-4">
            <p className="text-muted-foreground">
              Are you a business owner?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Admin Login
              </Link>
            </p>
             <div className="w-full flex flex-col items-center gap-4">
                <div className="relative w-full flex items-center">
                    <Separator className="flex-1" />
                    <span className="px-2 text-xs text-muted-foreground">Or continue as</span>
                    <Separator className="flex-1" />
                </div>
                <div className="w-full flex gap-4">
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/staff-dashboard">Staff (No Auth)</Link>
                    </Button>
                </div>
            </div>
          </CardFooter>
        </Card>
    </div>
  );
}
