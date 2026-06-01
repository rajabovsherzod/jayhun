const STEPS = [
    { status: "pending",    label: "Tayyor bo'lmoqda",    icon: "hourglass_empty" },
    { status: "assigned",   label: "Haydovchi biriktirildi", icon: "person_pin" },
    { status: "picked_up",  label: "Olib ketildi",        icon: "inventory_2" },
    { status: "in_transit", label: "Yo'lda",              icon: "local_shipping" },
    { status: "arrived",    label: "Yetib keldi",         icon: "location_on" },
    { status: "delivered",  label: "Topshirildi",         icon: "check_circle" },
] as const;

type StepStatus = typeof STEPS[number]["status"];

interface Props {
    currentStatus: string;
    delivery?: {
        driver_id?: string;
        picked_up_at?: string;
        delivered_at?: string;
        failed_reason?: string;
        current_lat?: number;
        current_lng?: number;
    } | null;
}

const ORDER: Record<string, number> = Object.fromEntries(STEPS.map((s, i) => [s.status, i]));

export const TrackingTimeline = ({ currentStatus, delivery }: Props) => {
    const currentIdx = ORDER[currentStatus] ?? 0;
    const failed = currentStatus === "failed";

    return (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#c1c9bf]/20">
            <p className="mb-4 text-[14px] font-bold text-primary">Yetkazish holati</p>

            {failed && delivery?.failed_reason && (
                <div className="mb-4 rounded-xl bg-red-50 px-3 py-2.5 text-[12px] font-semibold text-red-600 ring-1 ring-red-200">
                    ❌ Muvaffaqiyatsiz: {delivery.failed_reason}
                </div>
            )}

            <div className="flex flex-col gap-0">
                {STEPS.map((step, i) => {
                    const done = i < currentIdx;
                    const active = i === currentIdx && !failed;
                    const pending = i > currentIdx;

                    return (
                        <div key={step.status} className="flex items-start gap-3">
                            {/* Line + dot */}
                            <div className="flex flex-col items-center">
                                <div className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                                    done ? "bg-[#325f3f]" : active ? "bg-[#325f3f] ring-4 ring-[#325f3f]/20" : "bg-[#e8eae8]"
                                }`}>
                                    <span className={`material-symbols-outlined icon-fill text-[15px] ${
                                        done || active ? "text-white" : "text-tertiary"
                                    }`}>
                                        {done ? "check" : step.icon}
                                    </span>
                                </div>
                                {i < STEPS.length - 1 && (
                                    <div className={`mt-1 h-8 w-0.5 ${done ? "bg-[#325f3f]" : "bg-[#e8eae8]"}`} />
                                )}
                            </div>

                            {/* Label */}
                            <div className="pt-1.5 pb-6">
                                <p className={`text-[13px] font-semibold ${
                                    done ? "text-[#325f3f]" : active ? "text-primary" : "text-tertiary"
                                }`}>
                                    {step.label}
                                </p>
                                {active && !failed && (
                                    <p className="mt-0.5 text-[11px] text-[#325f3f]">Hozirgi holat</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {delivery?.delivered_at && (
                <p className="mt-2 text-[12px] text-tertiary">
                    Topshirildi: {new Date(delivery.delivered_at).toLocaleString("uz-UZ")}
                </p>
            )}
        </div>
    );
};
