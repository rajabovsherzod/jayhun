import { SellerSidebar } from "@/components/agro/seller/seller-sidebar";
import { ShopGuard } from "@/components/agro/seller/shop-guard";

export default function SellerMainLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col h-dvh overflow-hidden bg-[#f4fafd] lg:flex-row">
            <SellerSidebar />
            <main className="flex-1 overflow-y-auto">
                <div className="p-6 pb-12 lg:p-8 lg:pb-14">
                    <ShopGuard>{children}</ShopGuard>
                </div>
            </main>
        </div>
    );
}
