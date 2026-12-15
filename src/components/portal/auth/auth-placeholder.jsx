'use client'

// Wave 1 placeholder for the pages without the shell (File A 4:2; built in Wave 2). Sign in already works in the
// demo (any credentials → the seeded charity, brief §6g), so «سجّلي خروجك» has somewhere to land.
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { useRouter, Link } from '@/i18n/navigation'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty } from '@/components/ui/empty'
import { signIn } from '@/lib/store/actions'

export function AuthPlaceholder({ page }) {
  const t = useTranslations('auth')
  const tc = useTranslations('common')
  const router = useRouter()
  const enter = () => {
    signIn()
    router.replace('/')
  }
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md items-center py-10">
        <Empty
          icon="lovely"
          title={t(`pages.${page}`)}
          description={tc('comingSoon')}
          action={
            page === 'signIn' ? (
              <Button onClick={enter}>
                <Icon name="login" size={16} />
                {t('signInAction')}
              </Button>
            ) : (
              <Button variant="outline" asChild>
                <Link href="/sign-in">{t('signInAction')}</Link>
              </Button>
            )
          }
        />
      </Card>
    </main>
  )
}
