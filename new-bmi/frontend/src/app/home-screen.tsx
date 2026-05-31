"use client";

import { HeroSection } from "@/components/agro/hero/hero-section";
import { FeaturedProductsSection } from "@/components/agro/products/featured-products-section";
import { SellerCtaBanner } from "@/components/agro/cta/seller-cta-banner";
import { SiteFooter } from "@/components/agro/footer/site-footer";

export const HomeScreen = () => (
    <>
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-24 md:px-12 md:pb-0">
            <div className="flex flex-col gap-16 py-8 md:py-12">
                <HeroSection />
                <FeaturedProductsSection />
                <SellerCtaBanner />
            </div>
        </main>
        <SiteFooter />
    </>
);
