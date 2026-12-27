"use client";

import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { CELEBRATION_COPY as COPY, CELEBRATION_KIND, CELEBRATION_STATUS } from "@/constants/celebrationPosts";
import type { CelebrationPost } from "@/types/celebrationPosts";
import { formatApiDateDisplay } from "@/utils/apiDate";

function PostMessage({ post }: { post: CelebrationPost }) {
  if (post.kind !== "ANNIVERSARY") return null;
  const open = post.waiting_for.length > 0;
  return (
    <div className="space-y-1">
      {post.messages.map((one) => (
        <p key={one.author_id} className="line-clamp-2"><span className="font-medium text-wt-text">{one.name}:</span> {one.words}</p>
      ))}
      {open ? <p className="text-xs text-wt-text-muted">{COPY.waitingFor(post.waiting_for)}</p> : null}
      {!open && post.messages.length === 0 ? <p className="text-xs text-wt-text-muted">{post.status === "WILL_POST" ? COPY.noManager : COPY.noMessageYet}</p> : null}
    </div>
  );
}

export function CelebrationPostTable({ posts, onOpen }: { posts: CelebrationPost[]; onOpen: (post: CelebrationPost) => void }) {
  return (
    <div className="wt-scroll-x-visible w-full overflow-x-auto">
      <WtTable className="w-full text-sm">
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.person}</TableHead>
            <TableHead>{COPY.columns.what}</TableHead>
            <TableHead>{COPY.columns.day}</TableHead>
            <TableHead>{COPY.columns.message}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.map((post) => (
            <TableRow key={`${post.kind}-${post.user_id}-${post.on_date}`}>
              <TableCell className="min-w-40">
                <p className="font-medium text-wt-text">{post.name}</p>
                <p className="mt-0.5 text-xs text-wt-text-muted">{post.department}</p>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {CELEBRATION_KIND[post.kind].label}
                {post.years ? <p className="mt-0.5 text-xs text-wt-text-muted">{COPY.years(post.years)}</p> : null}
              </TableCell>
              <TableCell className="whitespace-nowrap">{formatApiDateDisplay(post.on_date)}</TableCell>
              <TableCell className="max-w-md min-w-48"><PostMessage post={post} /></TableCell>
              <TableCell><WtStatusBadge tone={CELEBRATION_STATUS[post.status].tone}>{CELEBRATION_STATUS[post.status].label}</WtStatusBadge></TableCell>
              <TableCell className="text-right">
                {post.can_write || post.can_skip ? (
                  <Button size="sm" variant={post.can_write && !post.messages.some((one) => one.mine) ? "brand" : "outline"} onClick={() => onOpen(post)}>
                    {post.can_write && !post.messages.some((one) => one.mine) ? COPY.write : COPY.open}
                  </Button>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
