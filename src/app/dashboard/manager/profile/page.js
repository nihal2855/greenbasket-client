import ProfileSettings from "@/components/dashboard/ProfileSettings";

export const metadata = {
    title: "Manager Profile | GreenBasket",
};

export default function ManagerProfilePage() {
    return (
        <ProfileSettings
            heading="Manager Profile"
            subtitle="Update your personal details and review your assigned grocery store."
        />
    );
}
