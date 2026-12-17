import { BeneficiaryFormPage } from '@/components/modules/beneficiaries/form/beneficiary-form'
import { beneficiaryParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = beneficiaryParams

export default function Page() {
  return <BeneficiaryFormPage mode="edit" />
}
