"use client";

import { ListFilter } from "lucide-react";

import { FilterFields } from "@/components/dashboard/spaces/FilterFields";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverPortal, PopoverPositioner, PopoverTrigger } from "@/components/ui/popover";
import { FILTER_COPY as COPY } from "@/constants/spaces";
import type { Space, TicketFilter } from "@/types/space";
import { countFilters } from "@/utils/spaces";

export function FilterMenu({ space, filter, onChange }: { space: Space; filter: TicketFilter; onChange: (filter: TicketFilter) => void }) {
  const count = countFilters(filter);
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <ListFilter aria-hidden /> {COPY.button}{count > 0 ? ` (${count})` : ""}
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverPositioner side="bottom" align="start" sideOffset={6}>
          <PopoverContent className="max-h-[min(32rem,70dvh)] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto p-4">
            <FilterFields space={space} filter={filter} onChange={onChange} withStatus />
          </PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
