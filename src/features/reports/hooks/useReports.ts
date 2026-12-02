import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getBookingsReport,
  getCustomersReport,
  getSalesReport,
  listReportTours,
} from "@/features/reports/services/reportService";
import { queryKeys } from "@/services/query-keys";
import type { ReportFilters } from "@/types/report";

export function useSalesReport(filters: ReportFilters, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.reports.sales(JSON.stringify(filters)),
    queryFn: () => getSalesReport(filters),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useBookingsReport(filters: ReportFilters, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.reports.bookings(JSON.stringify(filters)),
    queryFn: () => getBookingsReport(filters),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useCustomersReport(filters: ReportFilters, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.reports.customers(JSON.stringify(filters)),
    queryFn: () => getCustomersReport(filters),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useReportTours() {
  return useQuery({ queryKey: queryKeys.reports.tours, queryFn: listReportTours });
}