import { useSearchParams } from "react-router-dom";
import type { BannerState, PublishStatus } from "@/types/content";

export type ContentTab = "posts" | "pages" | "banners" | "faqs";

const TABS: ContentTab[] = ["posts", "pages", "banners", "faqs"];
const BANNER_STATES: BannerState[] = ["active", "scheduled", "expired", "paused"];

export function useContentParams() {
  const [params, setParams] = useSearchParams();

  const tabParam = params.get("tab");
  const tab: ContentTab = TABS.find((t) => t === tabParam) ?? "posts";

  const statusParam = params.get("status");
  const status: PublishStatus | undefined =
    statusParam === "draft" || statusParam === "published" ? statusParam : undefined;

  const stateParam = params.get("state");
  const state: BannerState | undefined = BANNER_STATES.find((s) => s === stateParam);

  const update = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return {
    tab,
    status,
    state,
    /** Switching tabs clears the filters. */
    setTab: (value: ContentTab) => {
      const next = new URLSearchParams();
      if (value !== "posts") next.set("tab", value);
      setParams(next, { replace: true });
    },
    setStatus: (value: PublishStatus | undefined) => update("status", value),
    setState: (value: BannerState | undefined) => update("state", value),
  };
}