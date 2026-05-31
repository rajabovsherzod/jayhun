"use client";

import { cx } from "@/utils/cx";
import { useCategories } from "../hooks/use-categories";

interface CategoryFilterProps {
    selected?: string;
    onChange: (slug: string | undefined) => void;
}

export const CategoryFilter = ({ selected, onChange }: CategoryFilterProps) => {
    const { data: categories, isLoading } = useCategories();

    if (isLoading) {
        return (
            <div className="space-y-2.5">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-5 animate-pulse rounded-lg bg-[#e8eae8]" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-1">
            <CategoryRow
                label="Barchasi"
                active={!selected}
                onClick={() => onChange(undefined)}
            />
            {categories?.map((cat) => (
                <CategoryRow
                    key={cat.id}
                    label={cat.name_uz}
                    count={cat.product_count}
                    active={selected === cat.slug}
                    onClick={() => onChange(cat.slug)}
                />
            ))}
        </div>
    );
};

const CategoryRow = ({
    label,
    count,
    active,
    onClick,
}: {
    label: string;
    count?: number;
    active: boolean;
    onClick: () => void;
}) => (
    <button
        onClick={onClick}
        className={cx(
            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] transition-all duration-100",
            active
                ? "bg-[#325f3f] text-white font-semibold"
                : "text-secondary hover:bg-[#325f3f]/6 hover:text-[#325f3f]",
        )}
    >
        <span>{label}</span>
        {count !== undefined && (
            <span className={cx("text-[11px]", active ? "text-white/70" : "text-tertiary")}>
                {count}
            </span>
        )}
    </button>
);
