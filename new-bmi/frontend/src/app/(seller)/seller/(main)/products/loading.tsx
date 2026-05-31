export default function Loading() {
    return (
        <div className="flex flex-col gap-5">
            <div className="h-[88px] animate-pulse rounded-2xl bg-[#e8eae8]" />
            <div className="h-8 w-40 animate-pulse rounded-xl bg-[#e8eae8]" />
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#c1c9bf]/20">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 border-b border-[#f0eded] px-5 py-4">
                        <div className="size-12 animate-pulse rounded-xl bg-[#e8eae8]" />
                        <div className="flex-1 space-y-2">
                            <div className="h-4 w-48 animate-pulse rounded bg-[#e8eae8]" />
                            <div className="h-3 w-24 animate-pulse rounded bg-[#e8eae8]" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
