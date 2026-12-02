import { Avatar } from "@/components/ui/avatar/Avatar";
import { RoleBadge, StaffStatusBadge } from "@/features/staff/components/StaffBadges";
import { formatLastSignIn } from "@/features/staff/components/staffColumns";
import type { StaffMember } from "@/types/staff";

export function StaffCard({ member, isSelf }: { member: StaffMember; isSelf: boolean }) {
  return (
    <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={member.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-primary">
              {member.name}
              {isSelf && <span className="ml-2 text-xs font-normal text-foreground-muted">(you)</span>}
            </p>
            <p className="truncate text-xs text-foreground-muted">{member.email}</p>
          </div>
        </div>
        <StaffStatusBadge status={member.status} />
      </div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <RoleBadge role={member.role} />
        <span className="text-foreground-muted">Last sign-in: {formatLastSignIn(member.lastSignInAt)}</span>
      </div>
    </div>
  );
}