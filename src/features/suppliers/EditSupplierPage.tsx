import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { SupplierForm } from "@/features/suppliers/components/SupplierForm";
import { useSupplier, useUpdateSupplier } from "@/features/suppliers/hooks/useSuppliers";
import { ApiError } from "@/services/api-error";

export function EditSupplierPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: s, isLoading, error, refetch } = useSupplier(id);
  const update = useUpdateSupplier(id);

  if (isLoading) return <Skeleton className="h-96 w-full" />;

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

  return (
    <>
      <PageHeader title={`Edit ${s.name}`} />
      <SupplierForm
        mode="edit"
        initial={s}
        isSubmitting={update.isPending}
        cancelTo={`/admin/suppliers/${s.id}`}
        onSubmit={(input) => update.mutate(input, { onSuccess: () => navigate(`/admin/suppliers/${s.id}`) })}
      />
    </>
  );
}