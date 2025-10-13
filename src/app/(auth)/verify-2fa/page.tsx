
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
import { AlertCircle, Loader2 } from "lucide-react";
import { verifyTwoFactorAction } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Verify Code"}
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
  if (!status || !message || status !== "error") return null;

  return (
    <div
      className="flex items-start space-x-3 rounded-lg border p-4 text-sm bg-destructive/10 border-destructive/20 text-destructive"
    >
      <AlertCircle className="h-5 w-5 flex-shrink-0" />
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

function VerifyForm() {
    const [state, formAction] = useActionState(verifyTwoFactorAction, null);
    const searchParams = useSearchParams();
    const email = searchParams.get("email");

    return (
        <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline tracking-tight">Two-Factor Authentication</CardTitle>
            <CardDescription className="mt-2 text-sm">
                A verification code has been sent to your registered phone number.
            </CardDescription>
            </CardHeader>
            <form action={formAction}>
            <CardContent className="space-y-6">
                <input type="hidden" name="email" value={email || ''} />
                {state && <StatusAlert status={state.status} message={state.message} />}

                <div className="space-y-2">
                <Label htmlFor="code">Verification Code</Label>
                <Input
                    id="code"
                    name="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="123456"
                    required
                    minLength={6}
                    maxLength={6}
                />
                </div>
                
                <div>
                <SubmitButton />
                </div>
            </CardContent>
            <CardFooter className="flex justify-center text-sm">
                <p className="text-muted-foreground">Didn't receive a code? <button type="button" className="font-semibold text-primary hover:underline">Resend</button></p>
            </CardFooter>
            </form>
        </Card>
    )
}

export default function Verify2FAPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyForm />
        </Suspense>
    )
}
