import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { AxiosError } from "axios";

type ProfilePayload = { full_name: string };
type ApiError = { message: string };

export const useUpdateProfile = () =>
    useMutation<void, AxiosError<ApiError>, ProfilePayload>({
        mutationFn: (data) => api.put("/auth/profile", data),
    });
