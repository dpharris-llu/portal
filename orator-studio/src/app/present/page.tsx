import { redirect } from "next/navigation";

/** Present and Engage are one step now, named Engage; old links land there. */
export default function PresentHome() {
  redirect("/engage");
}
