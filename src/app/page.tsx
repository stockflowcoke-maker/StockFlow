
// This file is now redundant because the marketing landing page is in the (marketing) route group.
// We will keep this file to avoid breaking the build, but it will not be rendered.
// You can redirect from here if needed in the future, for example, based on authentication status.
import { redirect } from 'next/navigation';

export default function Home() {
  // The root of the site is now the marketing page located at /src/app/(marketing)/page.tsx
  // This page component will not be rendered, but we keep it to satisfy Next.js routing.
  // If you wanted to redirect authenticated users, you could do it here.
  
  // For now, we do nothing. The marketing page will be served by default.
  return null;
}
