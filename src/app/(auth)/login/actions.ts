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

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error("Login error:", error.message);
    if (error.message.includes("Email not confirmed")) {
        return {
            status: "error",
            message: "Your email is not confirmed. Please check your inbox for the confirmation link.",
        }
    }
    return {
      status: "error",
      message: error.message,
    };
  }
  
  if (!data.user) {
    return {
      status: "error",
      message: "An unknown authentication error occurred.",
    };
  }


  // The redirect will be handled by the middleware and callback pages
  // We just need to ensure the user is logged in.
  // We can fetch the profile here to check for status if needed before redirect.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", data.user.id)
    .single();

  if (profile?.status === 'pending') {
    await supabase.auth.signOut();
    return { status: 'error', message: 'Your account is pending approval. You will be notified once it is reviewed.' };
  }
  if (profile?.status === 'rejected') {
    await supabase.auth.signOut();
    return { status: 'error', message: 'Your account has been suspended. Please contact support.' };
  }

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
      // Fallback redirect if role is not set or unknown
      redirect('/');
  }
}
