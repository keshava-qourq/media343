import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import SignIn from "@/screens/SignIn";
import VerifyEmail from "@/screens/VerifyEmail";
import Home from "@/screens/Home";
import PostDetail from "@/screens/PostDetail";
import Profile from "@/screens/Profile";
import Notifications from "@/screens/Notifications";
import Moderation from "@/screens/Moderation";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"Media343"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/home" className={navLinkClass}>
            {"Home"}
          </NavLink>
          <NavLink to="/post-detail" className={navLinkClass}>
            {"Post"}
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            {"Profile"}
          </NavLink>
          <NavLink to="/notifications" className={navLinkClass}>
            {"Notifications & preferences"}
          </NavLink>
          <NavLink to="/moderation" className={navLinkClass}>
            {"Moderation queue"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route element={<Shell />}>
        <Route path="/home" element={<Home />} />
        <Route path="/post-detail" element={<PostDetail />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/moderation" element={<Moderation />} />
      </Route>
      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}
