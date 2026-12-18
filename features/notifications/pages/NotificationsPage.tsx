import { PageHeader } from "@/shared/components/layout/PageHeader";
import { SectionLabel } from "@/shared/components/ui/SectionLabel";
import { NotificationLog } from "../components/NotificationLog";
import { SendNotificationForm } from "../components/SendNotificationForm";

export default function NotificationsPage() {
  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Message members in the app, by push and by email"
      />
      <div className="space-y-8">
        <SendNotificationForm />
        <section className="space-y-4">
          <SectionLabel>Notification History</SectionLabel>
          <NotificationLog />
        </section>
      </div>
    </>
  );
}
