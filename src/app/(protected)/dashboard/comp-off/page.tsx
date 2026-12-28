import { redirect } from "next/navigation";

export default function DashboardCompOffPage() {
  redirect("/dashboard/leave?tab=comp-off");
}
