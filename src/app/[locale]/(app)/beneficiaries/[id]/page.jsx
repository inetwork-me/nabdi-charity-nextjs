import { ModulePage } from '@/components/portal/pages/module-page'
import { beneficiaryParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = beneficiaryParams

export default function Page() {
  return <ModulePage />
}
