import Image from "next/image";

type FloatingCard = {
    id: string;
    name: string;
    price: string;
    imageUrl: string;
    badge: string;
    rating?: number;
    className: string;
};

const CARDS: FloatingCard[] = [
    {
        id: "sabzi",
        name: 'Sabzi "Shirin"',
        price: "4,500 so'm/kg",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCsVPs7pF2oa7nknxQtrDRHmnNson66hNnzCe_vpLtBHPh1F7MTxTXsrZQudpIOtN4Qq2WPWqjnxCzR2W-dRIu1iOqxpZ6y5ggL3zaUpB2uMdqfcr61b9zyKoCkoGgp5p4o944AAOwHKBjkZVdg5iCJ47pmJc3As6DS_8iMuiQiYdMMLXdibi4phmov5zVibHde_eLP5Xd3t13in7UoqYmc9xm8iyV0MB9DQ5Kd9sf6C_LxyhXTogLabTvCWnfiuRfCbpRb60QI",
        badge: "Yangi",
        className: "absolute top-4 right-8 w-44 rotate-2 hover:rotate-0 z-20",
    },
    {
        id: "olma",
        name: "Qizil Olma",
        price: "8,000 so'm/kg",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuACOEtVxya6FaqV1CEEa5UX32JXkthK0DQM_NjFWuAy_Akzj8I-HpgYF00hCzUl0ffIsN_KP5XgzyHEf2H097TnptHFELtShEG8-wkI-H8y7OnwaW1SgMfchwjc2KEtJ5YekJUH4xUmOnpUohcQeXKdeG6ZBr5r_8udlONMqPwJIR1tcmL36-nE-iWs9zP0MG7-gcygIlYoN91a7-ajNOvc_fI5SxkMcoa8CdjZ_GpBzVue3T7RHuej6U_0CAkxXl6czRlI9HsD",
        badge: "",
        rating: 4.9,
        className: "absolute bottom-8 left-0 w-52 -rotate-2 hover:rotate-0 z-10",
    },
];

export const HeroFloatingCards = () => (
    <div className="relative h-[360px] w-full">
        {CARDS.map((card) => (
            <div
                key={card.id}
                className={`${card.className} rounded-2xl border border-[#c1c9bf]/20 bg-white p-3 shadow-ambient-lg transition-all duration-300`}
            >
                <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-[#e8eff1]">
                    <Image
                        src={card.imageUrl}
                        alt={card.name}
                        fill
                        className="object-cover"
                        sizes="200px"
                    />
                </div>
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <p className="text-[13px] font-bold text-[#161d1f]">{card.name}</p>
                        <p className="mt-0.5 text-[12px] font-semibold text-[#325f3f]">{card.price}</p>
                    </div>
                    {card.badge && (
                        <span className="shrink-0 rounded-md bg-[#cbfed4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#325f3f]">
                            {card.badge}
                        </span>
                    )}
                    {card.rating && (
                        <div className="flex shrink-0 items-center gap-0.5 text-[#325f3f]">
                            <span className="material-symbols-outlined icon-fill text-[13px]">star</span>
                            <span className="text-[12px] font-bold">{card.rating}</span>
                        </div>
                    )}
                </div>
            </div>
        ))}

        {/* Decorative circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-32 rounded-full bg-[#325f3f]/5 blur-xl pointer-events-none" />
    </div>
);
