import type { ColumnDef } from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { BannerStateBadge, BannerThumb } from "@/features/content/components/BannerBadges";
import type { BannerListItem } from "@/types/content";

const day = (d: string) => format(parseISO(d), "d MMM yyyy");

export function bannerSchedule(b: Pick<BannerListItem, "startDate" | "endDate">): string {
  if (b.startDate && b.endDate) return `${day(b.startDate)} to ${day(b.endDate)}`;
  if (b.startDate) return `From ${day(b.startDate)}`;
  if (b.endDate) return `Until ${day(b.endDate)}`;
  return "Always";
}

/**
 * Which columns stay as the window narrows:
 *   always:    Banner, State, Actions
 *   ≥ 768px:   + Schedule
 *   ≥ 1024px:  + Link
 * Below 640px the page shows cards instead of this table.
 */
export function buildBannerColumns(
  canPublish: boolean,
  onEdit: (banner: BannerListItem) => void,
  onTogglePaused: (banner: BannerListItem) => void,
): ColumnDef<BannerListItem>[] {
  return [
    {
      accessorKey: "title",
      header: "Banner",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <BannerThumb src={row.original.imageUrl} className="hidden w-24 sm:block" />
          <span className="font-semibold">{row.original.title}</span>
        </div>
      ),
    },
    {
      id: "schedule",
      header: "Schedule",
      accessorFn: (r) => bannerSchedule(r),
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => <span className="text-foreground-muted">{bannerSchedule(row.original)}</span>,
    },
    {
      accessorKey: "linkUrl",
      header: "Link",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => <span className="block max-w-48 truncate text-foreground-muted">{row.original.linkUrl}</span>,
    },
    {
      accessorKey: "state",
      header: "State",
      cell: ({ row }) => <BannerStateBadge state={row.original.state} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(row.original);
            }}
          >
            Edit
          </Button>
          {canPublish ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePaused(row.original);
              }}
            >
              {row.original.paused ? "Resume" : "Pause"}
            </Button>
          ) : null}
        </div>
      ),
    },
  ];
}