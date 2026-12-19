import { cn } from "@/lib/utils";

const SIZES = {
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-lg",
} as const;

export default function UserAvatar({
  name,
  image,
  size = "md",
  className,
}: {
  name: string;
  image?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const base = cn(
    "shrink-0 rounded-full ring-2 ring-white shadow-sm",
    SIZES[size],
    className
  );

  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar can be a data URL or an external provider URL
      <img src={image} alt={name} className={cn(base, "object-cover")} />
    );
  }

  return (
    <span
      className={cn(
        base,
        "flex items-center justify-center bg-rose-600 font-bold text-white"
      )}
    >
      {initials}
    </span>
  );
}
