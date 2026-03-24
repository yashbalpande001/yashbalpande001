import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function Home() {
  const session = await getSession();
  
  if (session && (session as any).role) {
    redirect(`/${(session as any).role.toLowerCase()}`);
  } else {
    redirect("/login");
  }
}
