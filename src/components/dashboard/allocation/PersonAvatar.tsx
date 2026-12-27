import { avatarGradientStyle, avatarInitials } from "@/components/dashboard/ui/profile";
import { cn } from "@/lib/utils";

/** Initials on the person's own colour; the name is always written next to it. */
export function PersonAvatar({ name, email, className }: { name: string; email: string; className?: string }) {
  return (
    <span aria-hidden style={avatarGradientStyle(name, email)} className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white", className)}>
      {avatarInitials(name)}
    </span>
  );
}
