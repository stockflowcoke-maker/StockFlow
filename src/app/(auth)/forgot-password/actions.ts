
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email(),
});

export async function forgotPasswordAction(_: any, formData: FormData): Promise<State> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const { email } = parsed.data;
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/update-password`,
  });

  if (error) {
    console.error("Forgot Password Error:", error.message);
    return {
      status: "error",
      message: "Could not send password reset email. Please try again.",
    };
  }

  return {
    status: "success",
    message: "Password reset link has been sent to your email address."
  };
}
