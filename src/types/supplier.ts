export type SupplierCategory = "hotel" | "transport" | "tour_partner";

export type SupplierStatus = "active" | "inactive";

export interface Supplier {
  id: string;
  name: string;
  category: SupplierCategory;
  status: SupplierStatus;
  contactName: string;
  email: string;
  phone: string;
  website: string;
  notes: string;
  /** The tours this supplier works on. */
  tourIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SupplierListItem extends Supplier {
  tourCount: number;
}

export interface SupplierDetail extends SupplierListItem {
  tours: { id: string; name: string }[];
}

/** What the create and edit forms submit. */
export type SupplierInput = Omit<Supplier, "id" | "createdAt" | "updatedAt">;

export interface SupplierFilters {
  category?: SupplierCategory;
  status?: SupplierStatus;
}