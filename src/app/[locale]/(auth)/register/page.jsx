import { Suspense } from 'react'
import { RegisterPage, RegisterSkeleton } from '@/components/portal/auth/register/register-page'

// Register steps 1–3 (?step=1|2|3). Suspense: the page reads the search params (static export).
export default function Page() {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <RegisterPage />
    </Suspense>
  )
}
