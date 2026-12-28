"use client";

import { CalendarPlus, Clock, SlidersHorizontal } from "lucide-react";
import Link from "next/link";

import { AddWidgetMenu } from "@/components/dashboard/home/AddWidgetMenu";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { Button } from "@/components/ui/button";
import { HOME_HEADER_COPY as COPY } from "@/constants/homeCards";
import { DASHBOARD_ROUTES } from "@/constants/routes";

type HomeHeaderProps = {
  subtitle: string;
  editMode: boolean;
  /** False where there are no cards to arrange. */
  canCustomize: boolean;
  onEditModeChange: (editing: boolean) => void;
  hiddenWidgets: { id: string; title: string }[];
  onShowWidget: (id: string) => void;
  onReset: () => void;
};

/** Title, what is waiting today, and the two things people come to Home to do. */
export function HomeHeader({ subtitle, editMode, canCustomize, onEditModeChange, hiddenWidgets, onShowWidget, onReset }: HomeHeaderProps) {
  const actions = editMode ? (
    <>
      <AddWidgetMenu hiddenWidgets={hiddenWidgets} onShow={onShowWidget} />
      <Button variant="outline" onClick={onReset}>{COPY.reset}</Button>
      <Button onClick={() => onEditModeChange(false)}>{COPY.done}</Button>
    </>
  ) : (
    <>
      {canCustomize ? <Button variant="ghost" size="icon" onClick={() => onEditModeChange(true)} aria-label={COPY.customize} title={COPY.customize}><SlidersHorizontal aria-hidden /></Button> : null}
      <Button variant="outline" nativeButton={false} render={<Link href={`${DASHBOARD_ROUTES.leave}?tab=my`} />}><CalendarPlus aria-hidden />{COPY.applyLeave}</Button>
      <Button nativeButton={false} render={<Link href={DASHBOARD_ROUTES.timelog} />}><Clock aria-hidden />{COPY.logTime}</Button>
    </>
  );
  return <PageHero title={COPY.title} description={subtitle} action={actions} />;
}
