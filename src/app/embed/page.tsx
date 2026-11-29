import EmbedClient from "@/components/EmbedClient";
import { getSession } from "@/lib/getSession";
import { redirect } from "next/navigation";

async function EmbedPage() {
  const session = await getSession();
  const ownerID = session?.user?.user?.id;

  if (!ownerID) {
    redirect("/");
  }

  return <EmbedClient ownerID={ownerID} />;
}

export default EmbedPage;
