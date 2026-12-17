import { CommitteePage } from '@/components/modules/offers/committee/committee-page'
import { caseParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = caseParams

export default function Page() {
  return <CommitteePage />
}
