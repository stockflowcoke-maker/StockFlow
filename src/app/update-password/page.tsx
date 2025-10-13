
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updatePasswordAction } from "./actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Update Password"}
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
  if (!status || !message) return null;

  const isError = status === "error";

  return (
    <div
      className={`flex items-start space-x-3 rounded-lg border p-4 text-sm ${
        isError ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-green-100 border-green-200 text-green-800"
      }`}
    >
      {isError ? <AlertCircle className="h-5 w-5 flex-shrink-0" /> : <CheckCircle className="h-5 w-5 flex-shrink-0" />}
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}


export default function UpdatePasswordPage() {
    const [state, formAction] = useActionState(updatePasswordAction, null);

    if (state?.status === 'success') {
        return (
          <div className="flex min-h-screen flex-col justify-center items-center px-6 py-12 lg:px-8 bg-muted/40">
            <Card className="w-full max-w-md shadow-lg">
                  <CardHeader className="text-center">
                      <div className="mx-auto h-12 w-12 text-green-600">
                          <CheckCircle className="h-12 w-12" />
                      </div>
                      <CardTitle className="mt-4 text-2xl font-headline tracking-tight text-green-700">Password Updated</CardTitle>
                      <CardDescription className="mt-2 text-sm">
                          {state.message}
                      </CardDescription>
                  </CardHeader>
                  <CardFooter className="flex justify-center">
                      <Button asChild>
                          <Link href="/login">Back to Login</Link>
                      </Button>
                  </CardFooter>
            </Card>
          </div>
       )
    }

    return (
        <div className="flex min-h-screen flex-col justify-center items-center px-6 py-12 lg:px-8 bg-muted/40">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader>
                    <CardTitle>Set a New Password</CardTitle>
                    <CardDescription>
                        You have been authenticated. Please enter and confirm your new password below.
                    </CardDescription>
                </CardHeader>
                 <form action={formAction}>
                    <CardContent className="space-y-4">
                        {state?.status === 'error' && <StatusAlert status={state.status} message={state.message} />}
                        <div className="space-y-2">
                            <Label htmlFor="password">New Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <SubmitButton />
                    </CardContent>
                </form>
            </Card>
        </div>
    )
}
