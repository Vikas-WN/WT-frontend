import type { QueryClient } from "@tanstack/react-query";

import { SPACE_QUERY_KEYS } from "@/constants/spaces";
import type { BoardView, Space, TicketCard, TicketFilter } from "@/types/space";
import { merged, SpaceNews } from "@/utils/spaceLive";

interface Followed {
  news: SpaceNews;
  live: boolean;
}

/** What is known of each space that was opened. Outside React: the boards' requests read it while they are on their way. */
const followed = new Map<string, Followed>();

export function follow(key: string, revision = 0): Followed {
  const known = followed.get(key) ?? { news: new SpaceNews(revision), live: false };
  followed.set(key, known);
  return known;
}

/** A board as it came from the server, with the changes that came in while it was on its way. */
export function caughtUp(client: QueryClient, key: string, boardId: number, filter: TicketFilter, view: BoardView): { view: BoardView; again: boolean } {
  const { news } = follow(key);
  const cards = news.after(view.revision);
  const space = client.getQueryData<Space>(SPACE_QUERY_KEYS.space(key));
  const board = space?.boards.find((one) => one.id === boardId);
  if (cards === null || !space || !board) return { view, again: cards === null };
  const next = merged(view, cards, board, filter, space, new Date());
  return { view: { ...next.view, revision: Math.max(view.revision, news.known) }, again: next.again };
}

/**
 * Puts changed tickets on every board of the space that is in memory. `revision` is given for news from the live
 * connection; without it they are the answer to a change of my own. Answers with the boards that must be asked for again.
 */
export function putOnBoards(client: QueryClient, key: string, cards: readonly TicketCard[], revision?: number): readonly unknown[][] {
  const space = client.getQueryData<Space>(SPACE_QUERY_KEYS.space(key));
  const again: unknown[][] = [];
  for (const [queryKey, view] of client.getQueriesData<BoardView>({ queryKey: SPACE_QUERY_KEYS.boards(key) })) {
    if (!view || (revision !== undefined && view.revision >= revision)) continue;
    const board = space?.boards.find((one) => one.id === queryKey[3]);
    if (!space || !board) {
      again.push([...queryKey]);
      continue;
    }
    const next = merged(view, cards, board, queryKey[4] as TicketFilter, space, new Date());
    client.setQueryData<BoardView>(queryKey, revision === undefined ? next.view : { ...next.view, revision });
    if (next.again) again.push([...queryKey]);
  }
  return again;
}
