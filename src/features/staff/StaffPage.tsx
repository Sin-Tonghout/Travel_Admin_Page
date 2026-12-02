import { Plus, ShieldCheck } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { StaffCard } from "@/features/staff/components/StaffCard";
import { buildStaffColumns } from "@/features/staff/components/staffColumns";
import { StaffFiltersBar } from "@/features/staff/components/StaffFiltersBar";
import { useStaffFilters } from "@/features/staff/hooks/useStaffFilters";
import { useSetStaffStatus, useStaffList } from "@/features/staff/hooks/useStaff";
import { useCurrentUser } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import type { StaffMember } from "@/types/staff";

const NO_STAFF: StaffMember[] = [];

export function StaffPage() {
  const navigate = useNavigate();
  const me = useCurrentUser();
  const filterState = useStaffFilters();
  const { data, isLoading, isError, isFetching, refetch } = useStaffList(filterState.filters);
  const { mutate: changeStatus } = useSetStaffStatus();

  const columns = useMemo(
    () =>
      buildStaffColumns(me.id, (member) => {
        const next = member.status === "active" ? "suspended" : "active";
        if (next === "suspended" && !window.confirm(`Suspend ${member.name}? They can't sign in until you reactivate them.`)) {
          return;
        }
        changeStatus({ id: member.id, status: next });
      }),
    [me.id, changeStatus],
  );
  const filtered = filterState.activeCount > 0;

  return (
    <>
      <PageHeader
        title="Staff & roles"
        description="Manage who can sign in and what they can do."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/admin/staff/roles">
                <ShieldCheck className="size-4" />
                Role permissions
              </Link>
            </Button>
            <Button asChild>
              <Link to="/admin/staff/new">
                <Plus className="size-4" />
                Add staff
              </Link>
            </Button>
          </div>
        }
      />

      <div className="space-y-4">
        <StaffFiltersBar state={filterState} />

        {isError ? (
          <ErrorState
            title="We couldn't load the staff"
            description="Check your connection and try again."
            onRetry={() => refetch()}
          />
        ) : (
          <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
            <DataTable<StaffMember>
              columns={columns}
              data={data ?? NO_STAFF}
              loading={isLoading}
              pageSize={10}
              searchPlaceholder="Search by name or email"
              emptyTitle={filtered ? "No staff match these filters" : "No staff yet"}
              emptyDescription={filtered ? "Try clearing some filters." : "Add the first staff member."}
              onRowClick={(row: StaffMember) => navigate(`/admin/staff/${row.id}/edit`)}
              renderCard={(member: StaffMember) => <StaffCard member={member} isSelf={member.id === me.id} />}
            />
          </div>
        )}
      </div>
    </>
  );
}