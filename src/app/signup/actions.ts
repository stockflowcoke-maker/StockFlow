
"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// This is the new return type for our action.
// It returns a clear success or error state without trying to redirect.
type State = {
  status: "success" | "error";
  message: string;
};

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
  prevState: State | null,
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
  // We pass the additional data via the options.
  const { data, error } = await supabase.auth.signUp({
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

  if (!data.user) {
    return {
      status: "error",
      message: "Could not create user. Please try again.",
    };
  }

  // On successful signup, return a success status.
  // The client-side form will handle the redirect. This prevents the crash.
  return {
    status: "success",
    message: "Account created successfully! Redirecting...",
  };
}
