import { redirect } from "next/navigation";

import { isAdminSessionValid } from "@/lib/admin/require-session";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdminSessionValid())) {
    redirect("/admin/login?next=/admin");
  }

  return children;
}