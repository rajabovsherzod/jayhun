export const ProductSkeleton = () => (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-[#c1c9bf]/20 animate-pulse">
        <div className="aspect-[4/3] bg-[#e8eae8]" />
        <div className="flex flex-col gap-2.5 p-3">
            <div className="h-4 w-3/4 rounded-lg bg-[#e8eae8]" />
            <div className="h-4 w-1/2 rounded-lg bg-[#e8eae8]" />
            <div className="mt-1 flex justify-between">
                <div className="h-3 w-10 rounded-lg bg-[#e8eae8]" />
                <div className="h-3 w-16 rounded-lg bg-[#e8eae8]" />
            </div>
        </div>
    </div>
);

export const ProductSkeletonGrid = ({ count = 12 }: { count?: number }) => (
    <>
        {Array.from({ length: count }).map((_, i) => (
            <ProductSkeleton key={i} />
        ))}
    </>
);
