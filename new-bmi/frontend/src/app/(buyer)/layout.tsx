import { NavbarWithCart } from "@/components/agro/navbar/navbar-with-cart";
import { BottomNav } from "@/components/agro/bottom-nav/bottom-nav";

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-dvh flex-col bg-[#f4fafd] font-[family-name:var(--font-plus-jakarta-sans)]">
            <NavbarWithCart />
            <div className="flex flex-1 flex-col">
                {children}
            </div>
            <BottomNav />
        </div>
    );
}
