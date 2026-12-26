import ProfileSettings from "@/components/dashboard/ProfileSettings";

export const metadata = {
    title: "Admin Profile | GreenBasket",
};

export default function AdminProfilePage() {
    return (
        <ProfileSettings
            heading="Admin Profile"
            subtitle="View and update your administrator profile information."
        />
    );
}
