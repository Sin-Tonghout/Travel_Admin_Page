import { format, parseISO } from "date-fns";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Ban, Globe, Mail, Pencil, Phone, Trash2, UserCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { CategoryBadge, SupplierStatusBadge } from "@/features/suppliers/components/SupplierBadges";
import { useDeleteSupplier, useSetSupplierStatus, useSupplier } from "@/features/suppliers/hooks/useSuppliers";
import { ApiError } from "@/services/api-error";

function ContactRow({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 py-2.5 text-sm">
      <Icon className="mt-0.5 size-4 shrink-0 text-foreground-muted" aria-hidden />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export function SupplierDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: s, isLoading, error, refetch } = useSupplier(id);
  const setStatus = useSetSupplierStatus();
  const remove = useDeleteSupplier();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    );
  }

  if (error || !s) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-10 text-center">
        <h2 className="text-lg font-semibold">{notFound ? "Supplier not found" : "Could not load this supplier"}</h2>
        <div className="flex gap-2">
          {!notFound && <Button onClick={() => refetch()}>Try again</Button>}
          <Button variant="outline" onClick={() => navigate("/admin/suppliers")}>
            Back to suppliers
          </Button>
        </div>
      </div>
    );
  }

  const active = s.status === "active";
  const handleDelete = () => {
    if (!window.confirm(`Delete ${s.name}? This can't be undone.`)) return;
    remove.mutate(s.id, { onSuccess: () => navigate("/admin/suppliers") });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={s.name}
        description={s.contactName ? `Contact: ${s.contactName}` : undefined}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={s.category} />
            <SupplierStatusBadge status={s.status} />
            <Button
              variant="outline"
              loading={setStatus.isPending}
              onClick={() => setStatus.mutate({ id: s.id, status: active ? "inactive" : "active" })}
            >
              {active ? <Ban className="size-4" aria-hidden /> : <UserCheck className="size-4" aria-hidden />}
              {active ? "Deactivate" : "Activate"}
            </Button>
            <Button variant="outline" onClick={() => navigate(`/admin/suppliers/${s.id}/edit`)}>
              <Pencil className="size-4" aria-hidden /> Edit
            </Button>
            <Button variant="destructive" onClick={handleDelete} loading={remove.isPending}>
              <Trash2 className="size-4" aria-hidden /> Delete
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Tours that use this supplier</h2>
            {s.tours.length === 0 ? (
              <p className="mt-2 text-sm text-foreground-muted">No tours are linked yet. Link them from the edit page.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {s.tours.map((t) => (
                  <li key={t.id} className="py-2.5 text-sm">
                    <Link to={`/admin/tours/${t.id}`} className="font-medium text-primary hover:underline">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Notes</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-foreground-muted">{s.notes || "No notes yet."}</p>
          </section>
        </div>

        <aside className="space-y-6 lg:self-start">
          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Contact</h2>
            <ul className="mt-1 divide-y divide-border">
              {s.email && (
                <ContactRow icon={Mail}>
                  <a href={`mailto:${s.email}`} className="text-primary hover:underline">
                    {s.email}
                  </a>
                </ContactRow>
              )}
              {s.phone && <ContactRow icon={Phone}>{s.phone}</ContactRow>}
              {s.website && (
                <ContactRow icon={Globe}>
                  <a href={s.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {s.website}
                  </a>
                </ContactRow>
              )}
              {!s.email && !s.phone && !s.website && (
                <li className="py-2.5 text-sm text-foreground-muted">No contact details yet.</li>
              )}
            </ul>
          </section>

          <p className="text-xs text-foreground-muted">
            Added {format(parseISO(s.createdAt), "MMM d, yyyy")} · Updated {format(parseISO(s.updatedAt), "MMM d, yyyy")}
          </p>
        </aside>
      </div>
    </div>
  );
}