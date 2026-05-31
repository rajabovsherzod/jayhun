import { useMutation } from "@tanstack/react-query";
import { signIn, getSession } from "next-auth/react";

type VerifyPayload = { phone: string; otp: string; role?: string };
type VerifyResult = { isNew: boolean; role: string };

export const useVerifyOtp = () =>
    useMutation<VerifyResult, Error, VerifyPayload>({
        mutationFn: async ({ phone, otp, role = "buyer" }) => {
            const result = await signIn("credentials", { phone, otp, role, redirect: false });
            if (!result?.ok || result.error) {
                throw new Error("OTP_INVALID");
            }
            const session = await getSession();
            if (session?.accessToken) {
                localStorage.setItem("access_token", session.accessToken);
                localStorage.setItem("refresh_token", session.refreshToken ?? "");
            }
            return {
                isNew: !session?.user?.full_name,
                role: session?.user?.role ?? role,
            };
        },
    });
