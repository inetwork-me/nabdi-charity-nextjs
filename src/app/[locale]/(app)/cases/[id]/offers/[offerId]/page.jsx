import { OfferDetailPage } from '@/components/modules/offers/case/offer-detail-page'
import { offerParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = offerParams

export default function Page() {
  return <OfferDetailPage />
}
