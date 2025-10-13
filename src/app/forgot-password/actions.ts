
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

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
  const supabase = createServerActionClient({ cookies });

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });

  if (error) {
    return {
      status: "error",
      message: "Could not send password reset link. Please try again.",
    };
  }

  return {
    status: "success",
    message: "Password reset link sent! Please check your email inbox.",
  };
}
