import { ModulePage } from '@/components/portal/pages/module-page'
import { invoiceParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = invoiceParams

export default function Page() {
  return <ModulePage />
}
