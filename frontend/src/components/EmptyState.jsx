import React from "react";
import { Calendar, Inbox, MessageSquare, Users } from "lucide-react";

const ICON_MAP = {
  inbox: Inbox,
  calendar: Calendar,
  users: Users,
  message: MessageSquare
};

export default function EmptyState({ icon = "inbox", title, subtitle, action }) {
  const IconComp = typeof icon === "string" ? ICON_MAP[icon] || Inbox : icon;

  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <IconComp size={22} />
      </div>
      <p className="empty-state-title">{title}</p>
      {subtitle && <p className="empty-state-sub">{subtitle}</p>}
      {action && <div style={{ marginTop: 14 }}>{action}</div>}
    </div>
  );
}
