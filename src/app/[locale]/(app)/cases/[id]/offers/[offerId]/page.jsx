import { ModulePage } from '@/components/portal/pages/module-page'
import { offerParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = offerParams

export default function Page() {
  return <ModulePage />
}
