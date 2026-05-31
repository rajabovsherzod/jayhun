import Image from "next/image";
import { HeroSearchBar } from "./hero-search-bar";
import { HeroStats } from "./hero-stats";
import { HeroFloatingCards } from "./hero-floating-cards";

export const HeroSection = () => (
    <section className="relative w-full overflow-hidden rounded-2xl bg-[#FDF9F3] shadow-ambient-lg min-h-[520px] flex items-center">
        {/* Background image */}
        <div className="absolute inset-0 z-0">
            <Image
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUthhw_xty1Bs8ABsk9kSEdUAGuQ0psakVzkQ_It50ysr-iORu_-puKEZgHq8gPyI31IKjZINIo91U1B-e0o-9lsvMSmIodOgzK0RHW-6MNTtldRSiAvnADVLZTD5H12jEzgdlhY2POMSN53nXWUJ5TH80syTAW745mc4_SOQWfvtXMZj33edwDOzGtw--rQSq4m7idQ_h0X4uAx6wazmCMcctqUwA0BhKDnM_tCxzT78mNGtw_t6PV3jPzL5UiWM0I1CnTi-f"
                alt="Agro background"
                fill
                className="object-cover opacity-15"
                priority
            />
            {/* Subtle gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#FDF9F3] via-[#FDF9F3]/80 to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full grid grid-cols-1 gap-8 p-8 md:p-12 lg:grid-cols-12 lg:items-center">
            {/* Left column: text + search + stats */}
            <div className="lg:col-span-7 flex flex-col gap-6">
                {/* Badge pill */}
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#c1c9bf]/25 bg-white px-4 py-2 shadow-ambient">
                    <span className="material-symbols-outlined icon-fill text-[#325f3f] text-[16px]">eco</span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#325f3f]">
                        Premium Qishloq Xo'jaligi
                    </span>
                </div>

                {/* Headline */}
                <h1 className="font-[family-name:var(--font-montserrat)] text-[32px] font-bold leading-[1.2] text-[#161d1f] md:text-[48px] md:leading-[1.15]">
                    Fermadan Dasturxonga{" "}
                    <em className="not-italic text-[#325f3f]">To'g'ridan-to'g'ri</em>
                </h1>

                {/* Subtitle */}
                <p className="max-w-xl text-[17px] leading-relaxed text-[#414941]">
                    Eng toza va sifatli mahsulotlarni bevosita yetishtiruvchilardan xarid qiling.
                    Shaffof narxlar, ishonchli yetkazib berish.
                </p>

                {/* Search bar */}
                <HeroSearchBar />

                {/* Stats */}
                <HeroStats />
            </div>

            {/* Right column: floating cards */}
            <div className="hidden lg:block lg:col-span-5">
                <HeroFloatingCards />
            </div>
        </div>
    </section>
);
