import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { BannersPanel } from "@/features/content/components/BannersPanel";
import { EntriesPanel } from "@/features/content/components/EntriesPanel";
import { FaqsPanel } from "@/features/content/components/FaqsPanel";
import { useContentParams, type ContentTab } from "@/features/content/hooks/useContentParams";
import { SegmentedTabs } from "@/features/notifications/components/SegmentedTabs";

const tabs: { id: ContentTab; label: string }[] = [
  { id: "posts", label: "Posts" },
  { id: "pages", label: "Pages" },
  { id: "banners", label: "Banners" },
  { id: "faqs", label: "FAQs" },
];

export function ContentPage() {
  const { tab, status, state, setTab, setStatus, setState } = useContentParams();
  const entryKind = tab === "pages" ? "page" : "post";
  const isEntryTab = tab === "posts" || tab === "pages";

  return (
    <>
      <PageHeader
        title="Content"
        description="Posts, pages, banners and FAQs shown on your travel website."
        actions={
          isEntryTab ? (
            <Button asChild>
              <Link to={`/admin/content/new?kind=${entryKind}`}>
                <Plus className="size-4" />
                {entryKind === "post" ? "New post" : "New page"}
              </Link>
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-4">
        <SegmentedTabs label="Content type" options={tabs} value={tab} onChange={setTab} />
        {isEntryTab ? <EntriesPanel kind={entryKind} status={status} onStatusChange={setStatus} /> : null}
        {tab === "banners" ? <BannersPanel state={state} onStateChange={setState} /> : null}
        {tab === "faqs" ? <FaqsPanel /> : null}
      </div>
    </>
  );
}