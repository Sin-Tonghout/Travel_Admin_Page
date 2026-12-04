import { cn } from "@/lib/utils";

interface Props {
  count: number;
  /** "inline" sits at the end of the label. "overlay" sits on the icon's corner, for the collapsed sidebar. */
  variant?: "inline" | "overlay";
  className?: string;
}

export function NavUnreadBadge({ count, variant = "inline", className }: Props) {
  if (count <= 0) return null;

  return (
    <>
      <span
        aria-hidden
        className={cn(
          "flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-danger-foreground",
          variant === "overlay" && "absolute -right-2 -top-2",
          variant === "inline" && "ml-auto",
          className,
        )}
      >
        {count > 99 ? "99+" : count}
      </span>
      {variant === "inline" && <span className="sr-only">, {count} unread</span>}
    </>
  );
}