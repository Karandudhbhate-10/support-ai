import DashboardClient from "@/components/DashboardClient";
import { getSession } from "@/lib/getSession";
import { redirect } from "next/navigation";

async function DashboardPage() {
  const session = await getSession();
  const ownerID = session?.user?.user?.id;

  if (!ownerID) {
    redirect("/");
  }

  return <DashboardClient ownerID={ownerID} />;
}

export default DashboardPage;
