import { avatarColorStyle, avatarInitials } from "@/components/dashboard/ui/profile";
import { cn } from "@/lib/utils";

/** Initials on the person's own colour; the name is always written next to it. */
export function PersonAvatar({ name, email, className }: { name: string; email: string; className?: string }) {
  return (
    <span aria-hidden style={avatarColorStyle(name, email)} className={cn("grid size-7 shrink-0 place-items-center rounded-full text-2xs font-semibold text-white", className)}>
      {avatarInitials(name)}
    </span>
  );
}
