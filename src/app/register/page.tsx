import { redirect } from "next/navigation";

// Public self-registration has been removed — only the site owner creates
// accounts now (Admin → Users & Roles → नया उपयोगकर्ता जोड़ें). This route
// is kept as a redirect, rather than deleted outright, so any old bookmarks
// or search-indexed links to /register land somewhere useful instead of a
// dead 404.
export default function RegisterPage() {
  redirect("/login");
}
