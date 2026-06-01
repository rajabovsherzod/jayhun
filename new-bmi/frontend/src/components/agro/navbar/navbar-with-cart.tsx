"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Navbar } from "./navbar";
import { cartApi } from "@/lib/buyer-api";

export const NavbarWithCart = () => {
    const { data: session, status } = useSession();
    const isBuyer = status === "authenticated" && session?.user?.role === "buyer";

    const { data: cart } = useQuery({
        queryKey: ["cart"],
        queryFn: cartApi.get,
        enabled: isBuyer,
        staleTime: 30_000,
        refetchOnWindowFocus: true,
    });

    const cartCount = cart?.items?.length ?? 0;

    return <Navbar cartCount={cartCount} />;
};
