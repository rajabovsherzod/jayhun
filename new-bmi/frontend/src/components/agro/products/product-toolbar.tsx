"use client";

import { LayoutGrid02, List } from "@untitledui/icons";
import { Input } from "@/components/base/input/input";
import { SearchMd } from "@untitledui/icons";
import { cx } from "@/utils/cx";

interface ProductToolbarProps {
    total: number;
    isLoading: boolean;
    viewMode: "grid" | "list";
    onViewModeChange: (mode: "grid" | "list") => void;
    searchValue: string;
    onSearchChange: (value: string) => void;
    onSearchSubmit: () => void;
}

export const ProductToolbar = ({
    total,
    isLoading,
    viewMode,
    onViewModeChange,
    searchValue,
    onSearchChange,
    onSearchSubmit,
}: ProductToolbarProps) => (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: count */}
        <p className="text-[15px] text-secondary">
            {isLoading
                ? "Yuklanmoqda…"
                : <>
                    Jami{" "}
                    <span className="font-semibold text-[#325f3f]">{total.toLocaleString()}</span>{" "}
                    ta mahsulot topildi
                  </>
            }
        </p>

        {/* Right: search + view toggle */}
        <div className="flex items-center gap-3">
            {/* Search */}
            <div className="w-52">
                <Input
                    icon={SearchMd}
                    placeholder="Mahsulot qidirish…"
                    value={searchValue}
                    onChange={onSearchChange}
                    onKeyDown={(e) => e.key === "Enter" && onSearchSubmit()}
                    size="sm"
                />
            </div>

            {/* Grid / List toggle */}
            <div className="flex rounded-lg bg-[#f0eded] p-0.5">
                <button
                    onClick={() => onViewModeChange("grid")}
                    aria-label="Grid"
                    className={cx(
                        "rounded-md p-1.5 transition-all",
                        viewMode === "grid"
                            ? "bg-white shadow-xs text-[#325f3f]"
                            : "text-secondary hover:text-[#325f3f]",
                    )}
                >
                    <LayoutGrid02 data-icon className="size-4" />
                </button>
                <button
                    onClick={() => onViewModeChange("list")}
                    aria-label="List"
                    className={cx(
                        "rounded-md p-1.5 transition-all",
                        viewMode === "list"
                            ? "bg-white shadow-xs text-[#325f3f]"
                            : "text-secondary hover:text-[#325f3f]",
                    )}
                >
                    <List data-icon className="size-4" />
                </button>
            </div>
        </div>
    </div>
);
