// This file is intentionally left empty. The root of the site is now served by the (marketing) route group.
// This file is now redundant and will be removed.

import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to the marketing page to ensure it's the default.
  // This is a failsafe in case the routing doesn't automatically pick up the route group.
  redirect('/');
}
