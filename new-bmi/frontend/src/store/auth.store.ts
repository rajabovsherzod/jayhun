import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "super_admin" | "moderator" | "seller" | "buyer" | "delivery_man";

export type AuthUser = {
    id: string;
    phone: string;
    full_name?: string;
    email?: string;
    avatar_url?: string;
    role: UserRole;
};

type AuthState = {
    user: AuthUser | null;
    accessToken: string | null;

    // Computed
    isAuthenticated: boolean;
    isBuyer:   boolean;
    isSeller:  boolean;
    isModerator: boolean;
    isAdmin:   boolean;
    isDelivery: boolean;

    // Actions
    setAuth: (user: AuthUser, accessToken: string, refreshToken: string) => void;
    clearAuth: () => void;
    updateUser: (partial: Partial<AuthUser>) => void;
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isBuyer:    false,
            isSeller:   false,
            isModerator: false,
            isAdmin:    false,
            isDelivery: false,

            setAuth: (user, accessToken, refreshToken) => {
                if (typeof window !== "undefined") {
                    localStorage.setItem("access_token", accessToken);
                    localStorage.setItem("refresh_token", refreshToken);
                }
                set({
                    user,
                    accessToken,
                    isAuthenticated: true,
                    isBuyer:    user.role === "buyer",
                    isSeller:   user.role === "seller",
                    isModerator: user.role === "moderator",
                    isAdmin:    user.role === "super_admin",
                    isDelivery: user.role === "delivery_man",
                });
            },

            clearAuth: () => {
                if (typeof window !== "undefined") {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh_token");
                }
                set({
                    user: null,
                    accessToken: null,
                    isAuthenticated: false,
                    isBuyer: false, isSeller: false,
                    isModerator: false, isAdmin: false, isDelivery: false,
                });
            },

            updateUser: (partial) => {
                const { user } = get();
                if (!user) return;
                set({ user: { ...user, ...partial } });
            },
        }),
        { name: "agro-auth", partialize: (s) => ({ user: s.user, accessToken: s.accessToken }) },
    ),
);
