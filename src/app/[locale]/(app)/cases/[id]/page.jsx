import { CaseDetailPage } from '@/components/modules/cases/detail/case-detail-page'
import { caseParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = caseParams

export default function Page() {
  return <CaseDetailPage />
}
