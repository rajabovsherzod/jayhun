import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api-client";
import { qk } from "@/lib/query-keys";
import { AxiosError } from "axios";

type ProfilePayload = { full_name: string };
type ApiError = { message: string };

export const useUpdateProfile = () => {
    const qc = useQueryClient();
    const { update: updateSession } = useSession();

    return useMutation<void, AxiosError<ApiError>, ProfilePayload>({
        mutationFn: (data) => api.put("/auth/profile", data),
        onSuccess: async (_data, variables) => {
            await updateSession({ full_name: variables.full_name });
            qc.invalidateQueries({ queryKey: qk.currentUser() });
        },
    });
};
