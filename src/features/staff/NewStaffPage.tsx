import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { StaffForm } from "@/features/staff/components/StaffForm";
import { useCreateStaff } from "@/features/staff/hooks/useStaff";
import { useCurrentUser } from "@/hooks/useAuth";
import { roles } from "@/lib/permissions";

export function NewStaffPage() {
  const navigate = useNavigate();
  const me = useCurrentUser();
  const create = useCreateStaff();
  const allowedRoles = me.role === "super_admin" ? roles : roles.filter((r) => r !== "super_admin");

  return (
    <>
      <PageHeader title="Add staff" description="They can sign in with this email right away." />
      <StaffForm
        mode="create"
        allowedRoles={allowedRoles}
        isSubmitting={create.isPending}
        cancelTo="/admin/staff"
        onSubmit={(input) => create.mutate(input, { onSuccess: () => navigate("/admin/staff") })}
      />
    </>
  );
}