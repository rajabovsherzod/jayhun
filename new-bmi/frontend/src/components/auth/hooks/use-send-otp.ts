import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { AxiosError } from "axios";

type SendOtpPayload = { phone: string };
type ApiError = { message: string };

export const useSendOtp = () =>
    useMutation<void, AxiosError<ApiError>, SendOtpPayload>({
        mutationFn: ({ phone }) => api.post("/auth/send-otp", { phone }),
    });
