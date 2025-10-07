"use client";

import { useFormState, useFormStatus } from "react-dom";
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
import { Package, AlertCircle, AlertTriangle, CheckCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" aria-disabled={pending}>
      {pending ? "Logging in..." : "Login as Admin"}
    </Button>
  );
}

function StatusAlert({
  status,
  message,
}: {
  status: "error" | "success" | "pending_approval" | "rejected" | null;
  message: string | null;
}) {
  if (!status || !message) return null;

  const alertConfig = {
    error: {
      Icon: AlertCircle,
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/20",
      textColor: "text-destructive",
    },
    rejected: {
      Icon: AlertCircle,
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/20",
      textColor: "text-destructive",
    },
    pending_approval: {
      Icon: AlertTriangle,
      bgColor: "bg-warning/10",
      borderColor: "border-warning/20",
      textColor: "text-warning-foreground",
    },
    success: {
        Icon: CheckCircle,
        bgColor: "bg-success/10",
        borderColor: "border-success/20",
        textColor: "text-success-foreground",
    }
  }[status];

  if (!alertConfig) return null;

  const { Icon, bgColor, borderColor, textColor } = alertConfig;

  return (
    <div
      className={`flex items-start space-x-3 rounded-lg border p-4 text-sm ${bgColor} ${borderColor} ${textColor}`}
    >
      <Icon className="h-5 w-5" />
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

export function LoginForm() {
  const [state, formAction] = useFormState(login, null);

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
              Smart Inventory Management
            </CardDescription>
          </CardHeader>

          <form action={formAction}>
            <CardContent className="space-y-6">
              {state && <StatusAlert status={state.status} message={state.message} />}

              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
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
            
            <div className="w-full flex flex-col items-center gap-4">
                <div className="relative w-full flex items-center">
                    <Separator className="flex-1" />
                    <span className="px-2 text-xs text-muted-foreground">Or continue as</span>
                    <Separator className="flex-1" />
                </div>
                <div className="w-full flex gap-4">
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/admin-dashboard">Admin</Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                        <Link href="/super-admin-dashboard">Super Admin</Link>
                    </Button>
                </div>
            </div>

            <p className="text-muted-foreground text-xs pt-4">
                Powered by Supabase + StockFlow AI
            </p>
          </CardFooter>
        </Card>
    </div>
  );
}
