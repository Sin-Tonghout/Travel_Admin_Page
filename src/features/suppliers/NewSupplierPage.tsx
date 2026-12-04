import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { SupplierForm } from "@/features/suppliers/components/SupplierForm";
import { useCreateSupplier } from "@/features/suppliers/hooks/useSuppliers";

export function NewSupplierPage() {
  const navigate = useNavigate();
  const create = useCreateSupplier();

  return (
    <>
      <PageHeader title="Add supplier" description="A hotel, transport company or partner you work with." />
      <SupplierForm
        mode="create"
        isSubmitting={create.isPending}
        cancelTo="/admin/suppliers"
        onSubmit={(input) => create.mutate(input, { onSuccess: (s) => navigate(`/admin/suppliers/${s.id}`) })}
      />
    </>
  );
}