
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success" | "rejected";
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

  // Step 1: Sign in the user.
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return {
      status: "error",
      message: "Invalid credentials. Please try again.",
    };
  }
  
  // NOTE: The profile check is now removed from here. It will be handled
  // by the individual dashboard layouts. This prevents the "profile not found"
  // race condition error during login. The user's role will determine
  // which dashboard they are sent to.

  // Re-fetch profile just to get the role for redirection.
  // The layout will do a more robust check.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  // Step 2: Redirect based on role.
  switch (profile?.role) {
    case "super_admin":
      return redirect("/super-admin-dashboard");
    case "admin":
      return redirect("/admin-dashboard");
    case "staff":
    case "cashier":
    case "stock_manager":
       await supabase.auth.signOut();
       return {
        status: "error",
        message: "Staff members must use the Staff Login page.",
      };
    default:
      // This will handle the case where the profile might not be found immediately.
      // The user will see this message and can try logging in again after a moment.
      await supabase.auth.signOut();
      return {
        status: "error",
        message: "Your user role could not be determined. Please try again.",
      };
  }
}
