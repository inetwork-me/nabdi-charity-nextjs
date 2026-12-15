import { ModulePage } from '@/components/portal/pages/module-page'
import { caseParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = caseParams

export default function Page() {
  return <ModulePage />
}
