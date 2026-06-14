/**
 * src/app/page.tsx
 * ----------------
 * Root route. Immediately redirects to /dashboard.
 * The redirect is also defined in next.config.ts but this
 * file ensures Next.js App Router registers the route correctly.
 */

import { redirect } from 'next/navigation'

export default function RootPage() {
  redirect('/dashboard')
}