import { Skeleton } from "@/components/ui/skeleton";
import { CHAT_COPY as COPY } from "@/constants/chat";

const WIDTHS = ["w-2/3", "w-1/2", "w-3/4", "w-2/5", "w-3/5"];

function Lines({ className }: { className: string }) {
  return (
    <div role="status" aria-label={COPY.loading} className={className}>
      {WIDTHS.map((width) => (
        <div key={width} className="flex items-center gap-3">
          <Skeleton className="size-8 shrink-0 rounded-md" />
          <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-24" /><Skeleton className={`h-3 ${width}`} /></div>
        </div>
      ))}
    </div>
  );
}

export const ConversationSkeleton = () => <Lines className="space-y-4 px-2 py-3" />;
export const ThreadSkeleton = () => <Lines className="space-y-5 px-4 py-3" />;
