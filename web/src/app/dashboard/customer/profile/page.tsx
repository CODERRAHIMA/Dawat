import AccountProfileView from "@/components/dashboard/shared/AccountProfileView";

export default function CustomerProfilePage() {
  return (
    <AccountProfileView
      pageTitle="My Profile"
      pageSubtitle="Update your name and profile photo used for catering bookings."
      cardHeading="Customer Information"
      cardSubheading="Your account email stays fixed for booking history and sign-in."
      submitLabel="Save Customer Info"
    />
  );
}
