import { Ban, Trash2, UserCheck } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { StaffStatusBadge } from "@/features/staff/components/StaffBadges";
import { formatLastSignIn } from "@/features/staff/components/staffColumns";
import { StaffForm } from "@/features/staff/components/StaffForm";
import {
  useDeleteStaff,
  useSetStaffStatus,
  useStaffMember,
  useUpdateStaff,
} from "@/features/staff/hooks/useStaff";
import { useCurrentUser } from "@/hooks/useAuth";
import { roles } from "@/lib/permissions";
import { ApiError } from "@/services/api-error";

export function EditStaffPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const me = useCurrentUser();
  const { data: m, isLoading, error, refetch } = useStaffMember(id);
  const update = useUpdateStaff(id);
  const setStatus = useSetStaffStatus();
  const remove = useDeleteStaff();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !m) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-10 text-center">
        <h2 className="text-lg font-semibold">{notFound ? "Staff member not found" : "Could not load this account"}</h2>
        <div className="flex gap-2">
          {!notFound && <Button onClick={() => refetch()}>Try again</Button>}
          <Button variant="outline" onClick={() => navigate("/admin/staff")}>
            Back to staff
          </Button>
        </div>
      </div>
    );
  }

  const isSelf = m.id === me.id;
  const locked = m.role === "super_admin" && me.role !== "super_admin";
  const allowedRoles = me.role === "super_admin" ? roles : roles.filter((r) => r !== "super_admin");

  const toggleStatus = () => {
    const next = m.status === "active" ? "suspended" : "active";
    if (next === "suspended" && !window.confirm(`Suspend ${m.name}? They can't sign in until you reactivate them.`)) return;
    setStatus.mutate({ id: m.id, status: next });
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete ${m.name}'s account? This can't be undone.`)) return;
    remove.mutate(m.id, { onSuccess: () => navigate("/admin/staff") });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={m.name}
        description={m.email}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StaffStatusBadge status={m.status} />
            {!isSelf && !locked && (
              <>
                <Button variant="outline" onClick={toggleStatus} loading={setStatus.isPending}>
                  {m.status === "active" ? <Ban className="size-4" aria-hidden /> : <UserCheck className="size-4" aria-hidden />}
                  {m.status === "active" ? "Suspend" : "Reactivate"}
                </Button>
                <Button variant="destructive" onClick={handleDelete} loading={remove.isPending}>
                  <Trash2 className="size-4" aria-hidden /> Delete
                </Button>
              </>
            )}
          </div>
        }
      />

      <p className="text-sm text-foreground-muted">
        Last sign-in: {formatLastSignIn(m.lastSignInAt)}
        {isSelf && " · This is your own account."}
      </p>

      {locked ? (
        <div className="rounded-xl border border-border bg-surface p-6 text-sm">
          Only a Super Admin can edit Super Admin accounts.
        </div>
      ) : (
        <StaffForm
          key={`${m.id}-${m.role}`}
          mode="edit"
          initial={m}
          allowedRoles={allowedRoles}
          isSelf={isSelf}
          isSubmitting={update.isPending}
          cancelTo="/admin/staff"
          onSubmit={(input) =>
            update.mutate({ name: input.name, role: input.role }, { onSuccess: () => navigate("/admin/staff") })
          }
        />
      )}
    </div>
  );
}