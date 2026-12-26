import ProfileSettings from "@/components/dashboard/ProfileSettings";

export const metadata = {
    title: "Profile Management | GreenBasket",
};

export default function CustomerProfilePage() {
    return (
        <ProfileSettings
            heading="Profile Management"
            subtitle="Update your name, contact number, avatar, and default delivery address."
        />
    );
}
