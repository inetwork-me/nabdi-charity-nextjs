# Team & roles: every flow and its tour (V1.1)

Pages: /team (tabs Users · Roles & permissions · Committee), /team/users/[id]. Read roles see the pages; only the
admin (manageTeam) changes anything.

| Flow | Page / where | Roles | Tour | Notes |
| --- | --- | --- | --- | --- |
| Invite a user | /team «ادعُ مستخدم» | admin | `invite-user` (core 20) | core |
| Search by name or email, open the account | /team Users | everyone | `team-search` (700) | new |
| Team figures, filter by role and status, clear | /team Users | everyone | `team-filter` (701) | new; below 1024 the filters sit in a sheet |
| A user's page: head, account, what they can do, activity | /team/users/[id] | everyone | `team-user-page` (702) | new |
| Roles cards, committee add-on, permission matrix | /team?tab=roles | everyone | `team-roles` (703) | new |
| Committee: rule, decisions, members, privacy, open a member | /team?tab=committee | everyone | `team-committee` (704) | new |
| Open a committee decision's case | /team?tab=committee | everyone | `team-committee-decision` (705) | new |
| Edit the committee rule | /team?tab=committee «عدّل القاعدة» | admin | `committee-rule` (core 21) | core |
| Change a user's role (row ⋯) | /team Users | admin | `team-row-role` (706) | new |
| Pause an account and restore it (row ⋯) | /team Users | admin | `team-row-pause` (707) | new |
| Resend an invite (row ⋯) | /team Users | admin | `team-resend-invite` (708) | new |
| Cancel an invite | /team/users/[invited] | admin | `team-cancel-invite` (709) | new |
| Restore a paused account from its page | /team/users/[paused] | admin | `team-restore-user` (710) | new |
| Add a committee member («أضف عضو» → invite with committee on) | /team?tab=committee | admin | `team-add-member` (711) | new |
| Row ⋯ «افتح الحساب» | /team Users | everyone | `team-search` (row opens the same page) | same page as a row press |

Before: 2 tours. After: 14.
