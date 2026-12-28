import Image from "next/image";
import { WebTrakMark } from "@/components/shared/WebTrakMark";
import { DIRECTORY_COPY } from "@/constants/employeeDirectory";
import banner from "./webknot-profile-banner.png";

/** Only the background is cropped. Live type and a vector mark stay sharp at any pixel density. */
export function ProfileBanner() {
  const { lead, headline, company, suffix } = DIRECTORY_COPY.banner;
  return (
    <div className="wt-profile-banner @container relative isolate overflow-hidden text-white">
      <Image
        src={banner}
        alt=""
        fill
        sizes="(min-width: 1024px) calc(100vw - 100px), 100vw"
        className="-z-10 object-cover object-[center_42%]"
        loading="eager"
      />
      <div className="grid h-[clamp(5.5rem,19cqw,6rem)] place-content-center gap-1 pb-5 text-center @[35rem]:h-[clamp(6.5rem,10cqw,8rem)] @[35rem]:pb-0">
        <span className="text-[clamp(12px,1.5cqw,18px)] leading-tight font-normal tracking-tight text-white/90">{lead}</span>
        <span className="font-[family-name:var(--font-brand)] text-[clamp(19px,2.45cqw,30px)] leading-tight font-bold tracking-tight">{headline}</span>
      </div>
      <div className="absolute right-3 bottom-2 flex items-center gap-[.3em] text-[12px] leading-none uppercase @[35rem]:right-5 @[35rem]:bottom-4 @[35rem]:text-[clamp(14px,1.55cqw,18px)]">
        <WebTrakMark className="h-[1.4em] w-auto" />
        <div className="grid gap-[.08em]">
          <span className="font-serif tracking-[.025em]">{company}</span>
          <span className="text-[.38em] font-medium tracking-[.395em]">{suffix}</span>
        </div>
      </div>
    </div>
  );
}
