import { Check, Minus } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { useStaffList } from "@/features/staff/hooks/useStaff";
import { navGroups } from "@/lib/navigation";
import { canAccess, roleLabels, roles } from "@/lib/permissions";

export function RolesPage() {
  const staff = useStaffList({});
  const countFor = (role: (typeof roles)[number]) =>
    staff.data ? staff.data.filter((s) => s.role === role && s.status === "active").length : null;

  return (
    <>
      <PageHeader
        title="Role permissions"
        description="Which parts of the admin each role can open."
        actions={
          <Button asChild variant="outline">
            <Link to="/admin/staff">Back to staff</Link>
          </Button>
        }
      />

      <div className="space-y-4">
        <section className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th scope="col" className="px-5 py-3 font-semibold">Module</th>
                {roles.map((r) => (
                  <th key={r} scope="col" className="px-3 py-3 text-center font-semibold">
                    {roleLabels[r]}
                    <span className="block text-xs font-normal text-foreground-muted">
                      {countFor(r) === null ? "…" : `${countFor(r)} active`}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            {navGroups.map((group) => (
              <tbody key={group.label} className="divide-y divide-border border-t border-border">
                <tr className="bg-surface-muted">
                  <th colSpan={roles.length + 1} scope="colgroup" className="px-5 py-2 text-left text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                    {group.label}
                  </th>
                </tr>
                {group.items.map((item) => (
                  <tr key={item.module}>
                    <th scope="row" className="px-5 py-3 text-left font-medium">
                      {item.label}
                    </th>
                    {roles.map((r) => {
                      const allowed = canAccess(r, item.module);
                      return (
                        <td key={r} className="px-3 py-3 text-center">
                          {allowed ? (
                            <>
                              <Check className="mx-auto size-4" aria-hidden />
                              <span className="sr-only">Allowed</span>
                            </>
                          ) : (
                            <>
                              <Minus className="mx-auto size-4 text-foreground-muted" aria-hidden />
                              <span className="sr-only">No access</span>
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </section>

        <p className="text-xs text-foreground-muted">
          This table is read from <code>src/lib/permissions.ts</code>, so edit the <code>access</code> list there to change
          it. It only controls what the screens show. Real enforcement has to happen on the server (Phase 10).
        </p>
      </div>
    </>
  );
}