import { Bus, Handshake, Hotel } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SupplierCategory } from "@/types/supplier";

export const supplierCategories: { value: SupplierCategory; label: string; icon: LucideIcon }[] = [
  { value: "hotel", label: "Hotel", icon: Hotel },
  { value: "transport", label: "Transport", icon: Bus },
  { value: "tour_partner", label: "Tour partner", icon: Handshake },
];

export const categoryLabels = Object.fromEntries(supplierCategories.map((c) => [c.value, c.label])) as Record<
  SupplierCategory,
  string
>;