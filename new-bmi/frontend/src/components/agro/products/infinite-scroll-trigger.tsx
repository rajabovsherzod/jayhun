"use client";

import { useEffect, useRef } from "react";

interface InfiniteScrollTriggerProps {
    onIntersect: () => void;
    hasNextPage: boolean;
    isFetching: boolean;
}

export const InfiniteScrollTrigger = ({
    onIntersect,
    hasNextPage,
    isFetching,
}: InfiniteScrollTriggerProps) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && hasNextPage && !isFetching) {
                    onIntersect();
                }
            },
            { rootMargin: "300px", threshold: 0 },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [onIntersect, hasNextPage, isFetching]);

    if (!hasNextPage) return null;

    return (
        <div ref={ref} className="col-span-full flex justify-center py-8">
            {isFetching && (
                <div className="flex items-center gap-2 text-[13px] text-tertiary">
                    <span className="material-symbols-outlined animate-spin text-[18px] text-[#325f3f]">
                        progress_activity
                    </span>
                    Yuklanmoqda…
                </div>
            )}
        </div>
    );
};
