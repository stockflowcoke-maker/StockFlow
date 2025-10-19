
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export async function login(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = createClient();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;

  // 1. Authenticate with password
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    console.error("Login error:", error?.message);
    return {
      status: "error",
      message: error?.message || "An unknown authentication error occurred.",
    };
  }

  // The cookie is automatically set by the Supabase server client.
  // The callback page or a subsequent navigation will handle the final redirect.
  // We just need to trigger a redirect to a protected route to let the middleware work.
  // We can fetch the profile to decide where to go.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  switch (profile?.role) {
    case 'admin':
      redirect('/admin-dashboard');
    case 'super_admin':
      redirect('/super-admin-dashboard');
    case 'staff':
    case 'cashier':
    case 'stock_manager':
        redirect('/staff-dashboard');
    default:
        // If role is unknown, redirect to a generic authenticated page
        // or back to login with a message.
        redirect('/login?message=Login successful, but role is undetermined.');
  }
}
