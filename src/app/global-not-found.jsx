// The site-wide 404 (Next `global-not-found`, needed with two root layouts) = GitHub Pages' 404.html.
// 1. Its inline script opens the `_` placeholder for a detail URL whose id has no pre-rendered page (src/lib/id-fallback).
// 2. Anything else: DS Empty «ما لقينا هالصفحة» (common.notFound), shown in the URL's language (the script sets
//    lang/dir; CSS shows the matching block).
import './globals.css'
import { inter, plexArabic } from '@/lib/fonts'
import { fallbackScript } from '@/lib/id-fallback'
import { BASE_PATH } from '@/lib/demo'
import { Empty } from '@/components/ui/empty'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/icons'
import ar from '../../messages/ar/common.json'
import en from '../../messages/en/common.json'

export const metadata = { title: 'Nabdi · 404', robots: { index: false } }

function Block({ lang, copy }) {
  return (
    <div lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} data-nf={lang}>
      <Card className="items-center justify-center py-10 md:py-12">
        <Empty
          role="status"
          icon="search-status"
          title={copy.notFound.title}
          description={copy.notFound.body}
          action={
            <a href={`${BASE_PATH}/${lang}/`} className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Icon name="home-2" size={16} />
              {copy.notFound.action}
            </a>
          }
        />
      </Card>
    </div>
  )
}

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${plexArabic.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: fallbackScript(BASE_PATH) }} />
        <style>{`html[lang=en] [data-nf=ar],html:not([lang=en]) [data-nf=en]{display:none}`}</style>
      </head>
      <body className="flex min-h-dvh items-center justify-center bg-background p-4">
        <main className="w-full max-w-xl">
          <Block lang="ar" copy={ar} />
          <Block lang="en" copy={en} />
        </main>
      </body>
    </html>
  )
}
