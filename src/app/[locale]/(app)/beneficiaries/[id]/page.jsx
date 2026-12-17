import { BeneficiaryProfilePage } from '@/components/modules/beneficiaries/profile/profile-page'
import { beneficiaryParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = beneficiaryParams

export default function Page() {
  return <BeneficiaryProfilePage />
}
