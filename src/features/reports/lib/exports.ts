import { methodLabels } from "@/features/payments/lib/methods";
import { toCsv } from "@/features/reports/lib/csv";
import type { CsvColumn } from "@/features/reports/lib/csv";
import type { BookingRow, CustomerRow, SalesRow } from "@/types/report";

const salesColumns: CsvColumn<SalesRow>[] = [
  { header: "Payment", value: (r) => r.paymentId },
  { header: "Booking", value: (r) => r.bookingId },
  { header: "Date", value: (r) => r.date },
  { header: "Customer", value: (r) => r.customer },
  { header: "Email", value: (r) => r.email },
  { header: "Tour", value: (r) => r.tour },
  { header: "Destination", value: (r) => r.destination },
  { header: "Method", value: (r) => methodLabels[r.method] },
  { header: "Status", value: (r) => r.status },
  { header: "Amount (USD)", value: (r) => r.amount },
  { header: "Refunded (USD)", value: (r) => r.refunded },
  { header: "Discount (USD)", value: (r) => r.discount },
  { header: "Net (USD)", value: (r) => r.net },
];

export const salesCsv = (rows: SalesRow[]) => toCsv(salesColumns, rows);

export function bookingsCsv(rows: BookingRow[], showMoney: boolean): string {
  const columns: CsvColumn<BookingRow>[] = [
    { header: "Booking", value: (r) => r.bookingId },
    { header: "Created", value: (r) => r.created },
    { header: "Travel date", value: (r) => r.travelDate },
    { header: "Customer", value: (r) => r.customer },
    { header: "Email", value: (r) => r.email },
    { header: "Tour", value: (r) => r.tour },
    { header: "Destination", value: (r) => r.destination },
    { header: "Adults", value: (r) => r.adults },
    { header: "Children", value: (r) => r.children },
    { header: "Status", value: (r) => r.status },
    { header: "Lead time (days)", value: (r) => r.leadDays },
    ...(showMoney
      ? ([
          { header: "Payment", value: (r) => r.payment },
          { header: "Total (USD)", value: (r) => r.total },
          { header: "Coupon", value: (r) => r.coupon },
          { header: "Discount (USD)", value: (r) => r.discount },
        ] as CsvColumn<BookingRow>[])
      : []),
  ];
  return toCsv(columns, rows);
}

export function customersCsv(rows: CustomerRow[], showMoney: boolean): string {
  const columns: CsvColumn<CustomerRow>[] = [
    { header: "Name", value: (r) => r.name },
    { header: "Email", value: (r) => r.email },
    { header: "Type", value: (r) => r.segment },
    { header: "Bookings in period", value: (r) => r.bookings },
    ...(showMoney ? ([{ header: "Spend (USD)", value: (r) => r.spend }] as CsvColumn<CustomerRow>[]) : []),
    { header: "First booking", value: (r) => r.firstBooking },
    { header: "Last booking", value: (r) => r.lastBooking },
  ];
  return toCsv(columns, rows);
}