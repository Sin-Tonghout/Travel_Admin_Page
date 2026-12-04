export const queryKeys = {
  dashboard: (from: string, to: string, flags: string) => ["dashboard", from, to, flags] as const,
  bookings: {
    all: ["bookings"] as const,
    list: (filters: string) => ["bookings", "list", filters] as const,
    detail: (id: string) => ["bookings", "detail", id] as const,
  },
  tours: {
    all: ["tours"] as const,
    list: (filters: string) => ["tours", "list", filters] as const,
    detail: (id: string) => ["tours", "detail", id] as const,
  },
  destinations: {
    all: ["destinations"] as const,
    list: (filters: string) => ["destinations", "list", filters] as const,
    detail: (id: string) => ["destinations", "detail", id] as const,
  },
  customers: {
    all: ["customers"] as const,
    list: (filters: string) => ["customers", "list", filters] as const,
    detail: (id: string) => ["customers", "detail", id] as const,
    bookings: (id: string) => ["customers", "bookings", id] as const,
  },
  payments: {
    all: ["payments"] as const,
    list: (filters: string) => ["payments", "list", filters] as const,
    detail: (id: string) => ["payments", "detail", id] as const,
    summary: (filters: string) => ["payments", "summary", filters] as const,
  },
  availability: {
    all: ["availability"] as const,
    tours: ["availability", "tours"] as const,
    month: (tourId: string, month: string) => ["availability", "month", tourId, month] as const,
  },
    reviews: {
    all: ["reviews"] as const,
    list: (filters: string) => ["reviews", "list", filters] as const,
    detail: (id: string) => ["reviews", "detail", id] as const,
    summary: (tourId: string) => ["reviews", "summary", tourId] as const,
    tour: (tourId: string) => ["reviews", "tour", tourId] as const,
    tours: ["reviews", "tours"] as const,
  },
    promotions: {
    all: ["promotions"] as const,
    list: (filters: string) => ["promotions", "list", filters] as const,
    detail: (id: string) => ["promotions", "detail", id] as const,
    summary: ["promotions", "summary"] as const,
    tours: ["promotions", "tours"] as const,
  },
    reports: {
    all: ["reports"] as const,
    sales: (filters: string) => ["reports", "sales", filters] as const,
    bookings: (filters: string) => ["reports", "bookings", filters] as const,
    customers: (filters: string) => ["reports", "customers", filters] as const,
    tours: ["reports", "tours"] as const,
  },
    staff: {
    all: ["staff"] as const,
    list: (filters: string) => ["staff", "list", filters] as const,
    detail: (id: string) => ["staff", "detail", id] as const,
  },
    notifications: {
    all: ["notifications"] as const,
    feed: (role: string) => ["notifications", "feed", role] as const,
    templates: ["notifications", "templates"] as const,
  },
    suppliers: {
    all: ["suppliers"] as const,
    list: (filters: string) => ["suppliers", "list", filters] as const,
    detail: (id: string) => ["suppliers", "detail", id] as const,
    tours: ["suppliers", "tours"] as const,
  },
};