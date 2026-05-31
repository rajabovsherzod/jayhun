import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProfileScreen } from "@/components/agro/profile/profile-screen";

export const metadata = { title: "Profil — AGRO MARKET" };

export default async function ProfilePage() {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/auth");
    return <ProfileScreen />;
}
