export default function Loading() {
    return (
        <div className="flex flex-col gap-5">
            <div className="h-[88px] animate-pulse rounded-2xl bg-[#e8eae8]" />
            <div className="h-64 animate-pulse rounded-2xl bg-[#e8eae8]" />
            <div className="grid gap-5 lg:grid-cols-2">
                <div className="h-80 animate-pulse rounded-2xl bg-[#e8eae8]" />
                <div className="h-80 animate-pulse rounded-2xl bg-[#e8eae8]" />
            </div>
            <div className="h-40 animate-pulse rounded-2xl bg-[#e8eae8]" />
        </div>
    );
}
