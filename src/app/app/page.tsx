import { redirect } from "next/navigation";

// default landing for the app area is the friends feed
export default function AppRootPage() {
  redirect("/app/home");
}
