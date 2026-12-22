'use client'

import { useLocale } from 'next-intl'
import { InputGroup, InputGroupAddon, InputGroupDivider, InputGroupInput } from '@/components/ui/input-group'

const LABEL = { ar: 'رقم الجوال', en: 'Mobile number' }

/**
 * Input Group · Phone (Figma 10:84): "🇸🇦 +966" prefix (foreground) + 1×20 divider + number.
 * The group follows the page (Arabic: flag + «+966» at the right, user 2026-12-22); the number itself stays LTR so
 * its digit groups keep their order, aligned right in Arabic (globals.css). Placeholder "5X XXX XXXX".
 */
export function PhoneInput({ value, onChange, size = 'default', className, placeholder = '5X XXX XXXX', ...inputProps }) {
  const locale = useLocale()
  return (
    <InputGroup size={size} className={className}>
      <InputGroupAddon className="gap-2 text-foreground">
        <span aria-hidden="true">🇸🇦</span>
        <bdi dir="ltr" className="tabular-nums">+966</bdi>
        <InputGroupDivider />
      </InputGroupAddon>
      <InputGroupInput
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        dir="ltr"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={inputProps['aria-label'] ?? LABEL[locale] ?? LABEL.en}
        className="text-start tabular-nums"
        {...inputProps}
      />
    </InputGroup>
  )
}
