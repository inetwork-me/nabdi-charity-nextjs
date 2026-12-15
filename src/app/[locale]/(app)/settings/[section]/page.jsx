import { ModulePage } from '@/components/portal/pages/module-page'
import { SETTINGS_SECTIONS } from '@/components/portal/pages/routes'

export const dynamicParams = false
export const generateStaticParams = () => SETTINGS_SECTIONS.map((section) => ({ section }))

export default function Page() {
  return <ModulePage />
}
