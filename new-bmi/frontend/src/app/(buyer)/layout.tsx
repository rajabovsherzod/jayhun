import { Navbar } from "@/components/agro/navbar/navbar";
import { BottomNav } from "@/components/agro/bottom-nav/bottom-nav";

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-dvh flex-col bg-[#f4fafd] font-[family-name:var(--font-plus-jakarta-sans)]">
            <Navbar />
            {children}
            <BottomNav />
        </div>
    );
}
