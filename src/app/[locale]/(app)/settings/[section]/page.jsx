import { SettingsPage } from '@/components/modules/settings/settings-page'
import { SETTINGS_SECTIONS } from '@/components/portal/pages/routes'

export const dynamicParams = false
export const generateStaticParams = () => SETTINGS_SECTIONS.map((section) => ({ section }))

export default function Page() {
  return <SettingsPage />
}
