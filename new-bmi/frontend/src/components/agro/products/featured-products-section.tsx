import Link from "next/link";
import { ProductCard, type ProductCardProps } from "./product-card";

const FEATURED_PRODUCTS: ProductCardProps[] = [
    {
        id: "1",
        name: 'Pomidor "Yusupov"',
        price: "12,000",
        location: "Farg'ona, Oltiariq",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCwiu7f41Y2BXSGnoE9y-4cTFhiTHzzbRul9wOjAL5Wc4qjtThq6pNkmskPNpK1qzQU05CMSxllGHym-3YmaZLT3nP0QTFbjX7lfFd3pVnti_4lC-Zt-Lz5vymgVpkALR6cwDV1ZO0VIe8G-eumkWux2GMilE0c59IbXgnSzbb5JlDg1cTdXag-OlcDYOeM1jHxo7HOkt1aQp3u1k2XamkFnDjSiNUUkBnmvVkyoQyZFbjG7ojN3N9KTe-AkzxOb4HxYKQl8PuF",
        badge: "organic",
        badgeVariant: "organic",
        isVerified: true,
        rating: 4.8,
    },
    {
        id: "2",
        name: 'Kartoshka "Gala"',
        price: "4,500",
        location: "Samarqand, Toyloq",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDwTNTQhDYjeZgjcPL7rsEKBWouaNHMhLE6-GlhUqmI97_iTnGsSifNUT8dWCJwiBc6n3QiNeIs3YcfZHZgmdviAY0N4FaJ_wldDS9F5eLIuRtqMX1bmMCTRWD-5dcyUmTzTTNc-ieJgS872O354GO8Pb8DQ1NBF1WJ_wZ6fryjOCfamnFBILgSQs7U8K5al7wh83GCe_OTlFsSe8nIG1LgNNlVOg1hEyZEugDFZ2_QLNA70RXR5O8ecpqWaCbtU-TROYTc4nRA",
        badge: "new",
        badgeVariant: "new",
    },
    {
        id: "3",
        name: "Barra Ispanoq",
        price: "8,000",
        location: "Toshkent, Yunusobod",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDz_ie1JS15yot-PfbPqEdJGyon2-CSbafhBrqcDfej3sXOybSTxh9TDVyCIjSDUhmLNFuVR7yAFRfZMSXLCOlt7-AOmg3kuZgU0SK1Wn5Ol2SHO8RpGzoDu5WFd1oTuV16wF8LLqZ1ZjpdIYmuvGOV7V0bYFaaLLi0nQ0De3UFEyg9WOXDoEnF5asfUNonY4CSGRFZE-q_6iLqor5b5w7ZVc-eCY93nwUfR4uTn8TAFNTFJnxa-ATbFUc9-s5qdIlodmUxUDLF",
        badge: "organic",
        badgeVariant: "organic",
        rating: 4.9,
    },
    {
        id: "4",
        name: "Rangli Bulg'or qalampiri",
        price: "18,000",
        location: "Farg'ona, Qo'qon",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBHs6TYm2CB7hA4_Sa7_9zxEpa8kiOq9-H6GdGInRVU40dkLjPkmWJc7biZeEymCp-NusMCVsU3z_8oiLu1tzULdbQwGJIYqf3qk7AMFiYHmbtiGuwgLNifvCD5mCTMY20dbHSSEXnGuUD_yelqXUrp-o-DGOBdrleKnPe10Owz4muLpLaXea0d5l-hE99295LyNZXmRKeqTqIN1_C-rMpEJfVx_o8XPLYOXYxWDQmKWeShr1CY23uxwr1Yhkj2frYBYer5FGCG",
        badge: "greenhouse",
        badgeVariant: "greenhouse",
        isVerified: true,
    },
];

export const FeaturedProductsSection = () => (
    <section className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-end justify-between">
            <div>
                <h2 className="font-[family-name:var(--font-montserrat)] text-[26px] font-bold text-[#161d1f] md:text-[30px]">
                    Tavsiya Etiladi
                </h2>
                <p className="mt-1 text-[15px] text-[#414941]">
                    Eng so'nggi va yuqori baholangan mahsulotlar
                </p>
            </div>
            <Link
                href="/products"
                className="hidden items-center gap-1 text-[13px] font-semibold text-[#325f3f] hover:underline md:flex"
            >
                Barchasini ko'rish
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_PRODUCTS.map((product) => (
                <ProductCard key={product.id} {...product} />
            ))}
        </div>

        {/* Mobile see all */}
        <Link
            href="/products"
            className="flex items-center justify-center gap-2 rounded-xl border border-[#325f3f] py-3 text-[13px] font-semibold text-[#325f3f] md:hidden"
        >
            Barchasini ko'rish
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </Link>
    </section>
);
