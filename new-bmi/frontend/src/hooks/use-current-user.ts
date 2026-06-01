import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";

interface UserProfile {
    id: string;
    phone: string;
    role: string;
    full_name: string | null;
    avatar_url: string | null;
}

const fetchMe = (): Promise<UserProfile> =>
    api.get<{ data: UserProfile }>("/auth/me").then((r) => r.data.data);

export const useCurrentUser = () => {
    const { data: session, status } = useSession();

    const query = useQuery({
        queryKey: qk.currentUser(),
        queryFn: fetchMe,
        enabled: status === "authenticated",
        staleTime: 5 * 60 * 1000,
    });

    return {
        user: query.data ?? session?.user ?? null,
        isLoading: query.isLoading,
        refetch: query.refetch,
    };
};
