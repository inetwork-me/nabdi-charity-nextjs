import { ModulePage } from '@/components/portal/pages/module-page'
import { userParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = userParams

export default function Page() {
  return <ModulePage />
}
