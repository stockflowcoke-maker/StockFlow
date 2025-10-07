
"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const schema = z.object({
  fullName: z.string().min(1, { message: "Full name is required." }),
  businessName: z.string().min(1, { message: "Business name is required." }),
  phoneNumber: z.string().min(1, { message: "Phone number is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

export async function signupAction(
  formData: FormData
) {
  const supabase = createClient();

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    // In this simplified version, we can't easily show errors on the form.
    // The main goal is to prevent the crash.
    // For a better UX, we'd need the state management back, but this is the most direct fix.
    console.error(parsed.error.flatten().fieldErrors);
    return;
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
    console.error("Signup Error:", error.message);
    // Redirect to an error page or show a generic error message
    return redirect('/signup?error=' + encodeURIComponent(error.message));
  }

  if (!data.user) {
    return redirect('/signup?error=Could+not+create+user');
  }

  // On successful signup, redirect directly.
  return redirect("/admin-dashboard");
}
