import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = { sm: "size-4", md: "size-5", lg: "size-6" };

export function StarRating({ value, size = "sm", className }: Props) {
  const filled = Math.round(value);
  const label = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return (
    <span role="img" aria-label={`${label} out of 5 stars`} className={cn("inline-flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn(sizes[size], n <= filled ? "fill-highlight text-highlight" : "text-border")}
        />
      ))}
    </span>
  );
}