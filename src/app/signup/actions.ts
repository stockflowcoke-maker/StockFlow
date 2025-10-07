
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type State = {
  status: "success" | "error";
  message: string;
} | null;

const schema = z.object({
  fullName: z.string().min(1, { message: "Full name is required." }),
  businessName: z.string().min(1, { message: "Business name is required." }),
  phoneNumber: z.string().min(1, { message: "Phone number is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

export async function signup(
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

  const { email, password, fullName, businessName, phoneNumber } = parsed.data;

  // The database trigger 'handle_new_user' will create the profile.
  // We pass the extra details in the options.data object.
  // email_confirm is false by default in the trigger, allowing immediate login.
  const { data: authData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        data: {
            full_name: fullName,
            business_name: businessName,
            phone_number: phoneNumber,
        }
    }
  });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  if (authData.user) {
    // On successful signup, redirect to the admin dashboard.
    redirect("/admin-dashboard");
  }

  // This part should ideally not be reached if redirect works.
  return {
      status: "success",
      message: "Account created! Redirecting...",
  };
}
