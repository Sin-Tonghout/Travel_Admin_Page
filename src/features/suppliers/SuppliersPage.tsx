import { Plus } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { SupplierCard } from "@/features/suppliers/components/SupplierCard";
import { buildSupplierColumns } from "@/features/suppliers/components/supplierColumns";
import { SupplierFiltersBar } from "@/features/suppliers/components/SupplierFiltersBar";
import { useSupplierFilters } from "@/features/suppliers/hooks/useSupplierFilters";
import { useSetSupplierStatus, useSupplierList } from "@/features/suppliers/hooks/useSuppliers";
import { cn } from "@/lib/utils";
import type { SupplierListItem } from "@/types/supplier";

const NO_SUPPLIERS: SupplierListItem[] = [];

export function SuppliersPage() {
  const navigate = useNavigate();
  const filterState = useSupplierFilters();
  const { data, isLoading, isError, isFetching, refetch } = useSupplierList(filterState.filters);
  const { mutate: changeStatus } = useSetSupplierStatus();
  const columns = useMemo(
    () =>
      buildSupplierColumns((s) => changeStatus({ id: s.id, status: s.status === "active" ? "inactive" : "active" })),
    [changeStatus],
  );
  const filtered = filterState.activeCount > 0;

  return (
    <>
      <PageHeader
        title="Suppliers"
        description="Hotels, transport and partners your tours rely on."
        actions={
          <Button asChild>
            <Link to="/admin/suppliers/new">
              <Plus className="size-4" />
              Add supplier
            </Link>
          </Button>
        }
      />

      <div className="space-y-4">
        <SupplierFiltersBar state={filterState} />

        {isError ? (
          <ErrorState
            title="We couldn't load the suppliers"
            description="Check your connection and try again."
            onRetry={() => refetch()}
          />
        ) : (
          <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
            <DataTable<SupplierListItem>
              columns={columns}
              data={data ?? NO_SUPPLIERS}
              loading={isLoading}
              pageSize={10}
              searchPlaceholder="Search by name, contact, email or phone"
              emptyTitle={filtered ? "No suppliers match these filters" : "No suppliers yet"}
              emptyDescription={filtered ? "Try clearing some filters." : "Add the hotels and partners you work with."}
              onRowClick={(row: SupplierListItem) => navigate(`/admin/suppliers/${row.id}`)}
              renderCard={(supplier: SupplierListItem) => <SupplierCard supplier={supplier} />}
            />
          </div>
        )}
      </div>
    </>
  );
}