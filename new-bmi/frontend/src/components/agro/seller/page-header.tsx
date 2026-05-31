interface PageHeaderProps {
    title: string;
    subtitle?: string;
    icon: string;
    action?: React.ReactNode;
}

export const PageHeader = ({ title, subtitle, icon, action }: PageHeaderProps) => (
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#c1c9bf]/20">
        {/* Subtle gradient bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-[#e8f5e9]/40" />

        {/* Decorative icon — top right, rotated 15°, embedded in corner */}
        <div
            className="absolute -right-5 -top-5 flex size-24 items-center justify-center rounded-[20px] bg-[#325f3f] shadow-lg"
            style={{ transform: "rotate(15deg)" }}
        >
            <span
                className="material-symbols-outlined icon-fill text-white"
                style={{ fontSize: 40, transform: "rotate(-15deg)" }}
            >
                {icon}
            </span>
        </div>

        {/* Content */}
        <div className="relative z-10 flex items-end justify-between pr-16">
            <div>
                <h1 className="font-[family-name:var(--font-montserrat)] text-[22px] font-bold text-[#325f3f]">
                    {title}
                </h1>
                {subtitle && (
                    <p className="mt-1 text-[13px] text-tertiary">{subtitle}</p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    </div>
);
