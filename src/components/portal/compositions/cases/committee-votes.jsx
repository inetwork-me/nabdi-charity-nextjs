'use client'

// Committee votes card (WAVE0_MAP §4.9, B 2016:4787 / closed 2016:5227), 360 wide beside the offers.
// Title «أصوات اللجنة» + desc «أرسلتها نورة القحطاني 6 رجب 1448». Member rows py 10 gap 6 with Separators:
// Avatar 40 (initials) · name (Label 16) + role (Caption muted) · vote badge at the end (Primary soft «وتين»; not voted =
// Secondary soft «ما صوّتت للحين») · optional comment (Caption muted). The majority «3 من 4» lives in the status banner
// (CommitteeStatusBanner); voteTally() gives its numbers. Members are charity staff (never the beneficiary).
import * as React from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { CardTitle, CardDescription } from '@/components/ui/card'
import { CaseCard } from './case-card'

/** { voted, total, byChoice: { [vote]: count }, leader (vote with most votes or null on a tie) }. */
export function voteTally(members, majority) {
  const byChoice = {}
  let voted = 0
  for (const m of members) {
    if (m.vote == null) continue
    voted += 1
    byChoice[m.voteKey ?? m.vote] = (byChoice[m.voteKey ?? m.vote] ?? 0) + 1
  }
  const ranked = Object.entries(byChoice).sort((a, b) => b[1] - a[1])
  const leader = ranked.length && (ranked.length === 1 || ranked[0][1] > ranked[1][1]) ? ranked[0][0] : null
  const reached = majority != null && leader != null && byChoice[leader] >= majority
  return { voted, total: members.length, byChoice, leader, reached }
}

/** One member row. member: { name, role, initials, vote (label | null), gender ('female' | 'male'), comment }. */
export function MemberVoteRow({ member, className }) {
  const t = useTranslations('portal.cases.committee')
  return (
    <div data-slot="member-vote" className={cn('flex flex-col gap-1.5 py-2.5', className)}>
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar initials={member.initials} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="type-label text-foreground">{member.name}</span>
            {member.role && <span className="type-caption text-muted-foreground">{member.role}</span>}
          </div>
        </div>
        {member.vote != null ? (
          <Badge variant="primary" tone="soft">
            {member.vote}
          </Badge>
        ) : (
          <Badge variant="secondary" tone="soft">
            {t('notVoted', { gender: member.gender ?? 'other' })}
          </Badge>
        )}
      </div>
      {member.comment && <p className="type-caption text-muted-foreground">{member.comment}</p>}
    </div>
  )
}

/** Props: { members: [{ id, ...member }], description (sent by / date), title, className }. Card gap 8. */
export function VotesCard({ members, description, title, className, ...props }) {
  const t = useTranslations('portal.cases.committee')
  return (
    <CaseCard data-slot="votes-card" className={cn('gap-2', className)} {...props}>
      <CardTitle>{title ?? t('votesTitle')}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
      <div className="flex flex-col divide-y divide-border">
        {members.map((m) => (
          <MemberVoteRow key={m.id ?? m.name} member={m} />
        ))}
      </div>
    </CaseCard>
  )
}
