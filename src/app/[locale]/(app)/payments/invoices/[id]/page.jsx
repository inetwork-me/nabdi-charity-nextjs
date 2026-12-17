import { InvoicePage } from '@/components/modules/payments/invoice/invoice-page'
import { invoiceParams } from '@/data/static-ids'

export const dynamicParams = false
export const generateStaticParams = invoiceParams

export default function Page() {
  return <InvoicePage />
}
