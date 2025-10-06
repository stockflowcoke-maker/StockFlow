# **App Name**: StockFlow Login

## Core Features:

- Supabase Authentication: Authenticate users via email and password using Supabase Auth.
- Profile Status Verification: Verify user profile status (active, pending, rejected) stored in the Supabase profiles table to control access.
- Role-Based Redirection: Redirect users to different dashboards (Super Admin, Admin) based on their role specified in the Supabase profiles table.
- Error Handling: Display user-friendly error messages for invalid credentials, pending approval, or rejected accounts.
- Profile Fetch: Fetch user profiles from Supabase database after a successful login.

## Style Guidelines:

- Primary color: Blue (#2F80ED) for the main interactive elements.
- Accent color: Light blue (#56CCF2) for secondary interactive elements and highlights.
- Background color: Off-white (#F9FAFB) to provide a clean and neutral backdrop.
- Font: 'Inter' sans-serif font for a modern and clean look.
- Headings: 'Inter' Bold for clear hierarchy and readability.
- Centered login form on the screen for a focused user experience.
- Loading animation on the Login button when authenticating.