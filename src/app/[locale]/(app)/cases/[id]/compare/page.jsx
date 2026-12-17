import { ComparePage } from '@/components/modules/offers/case/compare-page'
import { caseParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = caseParams

export default function Page() {
  return <ComparePage />
}
