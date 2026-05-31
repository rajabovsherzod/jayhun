import type { Metadata, Viewport } from "next";
import { Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import { RouteProvider } from "@/providers/router-provider";
import { Theme } from "@/providers/theme";
import { QueryProvider } from "@/providers/query-provider";
import { AuthSessionProvider } from "@/providers/session-provider";
import "@/styles/globals.css";
import { cx } from "@/utils/cx";

const montserrat = Montserrat({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-montserrat",
    weight: ["600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-plus-jakarta-sans",
    weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
    title: "AGRO MARKET — Fermadan Dasturxonga To'g'ridan-to'g'ri",
    description: "Eng toza va sifatli qishloq xo'jaligi mahsulotlarini bevosita fermerlardan xarid qiling.",
};

export const viewport: Viewport = {
    themeColor: "#325f3f",
    colorScheme: "light",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="uz" suppressHydrationWarning>
            <head>
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
                />
            </head>
            <body className={cx(montserrat.variable, plusJakartaSans.variable, "bg-primary antialiased")}>
                <AuthSessionProvider>
                    <QueryProvider>
                        <RouteProvider>
                            <Theme>{children}</Theme>
                        </RouteProvider>
                    </QueryProvider>
                </AuthSessionProvider>
            </body>
        </html>
    );
}
