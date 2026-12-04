import { useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { InboxView } from "@/features/notifications/components/InboxView";
import { PreferencesView } from "@/features/notifications/components/PreferencesView";
import { SegmentedTabs } from "@/features/notifications/components/SegmentedTabs";
import { TemplatesView } from "@/features/notifications/components/TemplatesView";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";

type Tab = "inbox" | "preferences" | "templates";
const TABS: Tab[] = ["inbox", "preferences", "templates"];

export function NotificationsPage() {
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab") as Tab | null;
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : "inbox";
  const { unread } = useNotifications();

  const setTab = (id: Tab) => {
    const next = new URLSearchParams(params);
    next.set("tab", id);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader title="Notifications" description="Alerts, how you receive them, and the emails customers get." />

      <div className="mb-6">
        <SegmentedTabs<Tab>
          label="Notification sections"
          value={tab}
          onChange={setTab}
          options={[
            { id: "inbox", label: unread > 0 ? `Inbox (${unread})` : "Inbox" },
            { id: "preferences", label: "Preferences" },
            { id: "templates", label: "Email templates" },
          ]}
        />
      </div>

      {tab === "inbox" && <InboxView />}
      {tab === "preferences" && <PreferencesView />}
      {tab === "templates" && <TemplatesView />}
    </>
  );
}