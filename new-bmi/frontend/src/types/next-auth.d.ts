import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
    interface User {
        id: string;
        phone: string;
        role: string;
        full_name?: string;
        avatar_url?: string;
        accessToken: string;
        refreshToken: string;
    }

    interface Session {
        user: {
            id: string;
            phone: string;
            role: string;
            full_name?: string | null;
            email?: string | null;
            avatar_url?: string | null;
        };
        accessToken: string;
        refreshToken: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        phone: string;
        role: string;
        full_name?: string;
        avatar_url?: string;
        accessToken: string;
        refreshToken: string;
    }
}
