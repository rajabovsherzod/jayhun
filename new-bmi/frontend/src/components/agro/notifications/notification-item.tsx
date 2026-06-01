"use client";

const NOTIF_ICONS: Record<string, string> = {
    new_message:         "chat",
    deposit_paid:        "payments",
    pre_order_harvest_reminder: "agriculture",
    complaint_response:  "gavel",
    refund_approved:     "currency_exchange",
    product_approved:    "check_circle",
    product_rejected:    "cancel",
    new_complaint:       "warning",
    default:             "notifications",
};

interface Notification {
    id: string;
    type: string;
    title: string;
    body: string;
    is_read: boolean;
    created_at: string;
}

interface Props {
    notification: Notification;
    onRead: (id: string) => void;
}

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Hozirgina";
    if (m < 60) return `${m} daq`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} soat`;
    return `${Math.floor(h / 24)} kun`;
}

export const NotificationItem = ({ notification: n, onRead }: Props) => {
    const icon = NOTIF_ICONS[n.type] ?? NOTIF_ICONS.default;

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => !n.is_read && onRead(n.id)}
            onKeyDown={(e) => e.key === "Enter" && !n.is_read && onRead(n.id)}
            className={`flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors hover:bg-[#f9fafb] ${!n.is_read ? "bg-[#f0f7f2]" : ""}`}
        >
            <div className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${!n.is_read ? "bg-[#325f3f]/15" : "bg-[#f0f7f2]"}`}>
                <span className="material-symbols-outlined icon-fill text-[18px] text-[#325f3f]">{icon}</span>
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-primary">{n.title}</p>
                <p className="mt-0.5 text-[12px] text-secondary">{n.body}</p>
                <p className="mt-1 text-[10px] text-tertiary">{timeAgo(n.created_at)}</p>
            </div>
            {!n.is_read && (
                <div className="mt-1.5 size-2 shrink-0 rounded-full bg-[#325f3f]" />
            )}
        </div>
    );
};
