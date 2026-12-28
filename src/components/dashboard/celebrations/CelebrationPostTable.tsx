"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY, CELEBRATION_KIND, CELEBRATION_STATUS } from "@/constants/celebrationPosts";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import type { CelebrationPost } from "@/types/celebrationPosts";
import { formatApiDateDisplay } from "@/utils/apiDate";

const keyOf = (post: CelebrationPost) => `${post.kind}-${post.user_id}-${post.on_date}`;
const whatOf = (post: CelebrationPost) => [CELEBRATION_KIND[post.kind].label, post.years ? COPY.years(post.years) : null].filter(Boolean).join(", ");

function PostMessage({ post }: { post: CelebrationPost }) {
  if (post.kind !== "ANNIVERSARY") return null;
  const waiting = post.waiting_for.length > 0;
  return (
    <div className="space-y-1">
      {post.messages.map((one) => <p key={one.author_id} className="line-clamp-2 break-words"><span className="font-medium text-wt-text">{one.name}:</span> {one.words}</p>)}
      {waiting ? <p className="text-wt-text-muted">{COPY.waitingFor(post.waiting_for)}</p> : null}
      {!waiting && post.messages.length === 0 ? <p className="text-wt-text-muted">{post.status === "WILL_POST" ? COPY.noManager : COPY.noMessageYet}</p> : null}
    </div>
  );
}

function PostAction({ post, onOpen }: { post: CelebrationPost; onOpen: (post: CelebrationPost) => void }) {
  if (!post.can_write && !post.can_skip) return null;
  const asked = post.can_write && !post.messages.some((one) => one.mine);
  return (
    <Button size="sm" variant={asked ? "outline" : "ghost"} aria-label={asked ? COPY.writeFor(post.name) : COPY.openPost(post.name)} onClick={() => onOpen(post)}>
      {asked ? COPY.write : COPY.open}
    </Button>
  );
}

function Status({ post }: { post: CelebrationPost }) {
  return <WtStatusBadge tone={CELEBRATION_STATUS[post.status].tone}>{CELEBRATION_STATUS[post.status].label}</WtStatusBadge>;
}

/** Who is celebrated in the next days, and what is still needed. */
export function CelebrationPostTable({ posts, onOpen }: { posts: CelebrationPost[]; onOpen: (post: CelebrationPost) => void }) {
  const compact = useCompactViewport();
  if (compact) {
    return (
      <ul className="wt-flush divide-y divide-wt-border">
        {posts.map((post) => (
          <li key={keyOf(post)} className="px-4 py-3 text-sm">
            <div className="flex items-start justify-between gap-3"><WithFace name={post.name} who={personKey({ userId: post.user_id })} className="font-medium text-wt-text">{post.name}</WithFace><Status post={post} /></div>
            <p className="text-xs text-wt-text-muted">{formatApiDateDisplay(post.on_date)} · {whatOf(post)}</p>
            <div className="mt-1 text-xs"><PostMessage post={post} /></div>
            <div className="mt-2 empty:hidden"><PostAction post={post} onOpen={onOpen} /></div>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.day}</TableHead>
            <TableHead>{COPY.columns.person}</TableHead>
            <TableHead className="hidden lg:table-cell">{COPY.columns.what}</TableHead>
            <TableHead>{COPY.columns.message}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            <TableHead className="w-36"><span className="sr-only">{COPY.columns.action}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => (
            <TableRow key={keyOf(post)}>
              <TableCell className="whitespace-nowrap tabular-nums">{formatApiDateDisplay(post.on_date)}</TableCell>
              <TableCell className="whitespace-nowrap"><WithFace name={post.name} who={personKey({ userId: post.user_id })}><span className="block font-medium text-wt-text">{post.name}</span><span className="block text-xs text-wt-text-muted">{post.department}</span><span className="block text-xs text-wt-text-muted lg:hidden">{whatOf(post)}</span></WithFace></TableCell>
              <TableCell className="hidden whitespace-nowrap lg:table-cell">{whatOf(post)}</TableCell>
              <TableCell className="min-w-32 max-w-md whitespace-normal"><PostMessage post={post} /></TableCell>
              <TableCell><Status post={post} /></TableCell>
              <TableCell className="py-1 text-right"><PostAction post={post} onOpen={onOpen} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
