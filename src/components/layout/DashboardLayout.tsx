import { useEffect, useState, type ComponentType } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { HiOutlineArrowRightOnRectangle, HiOutlineBars3, HiOutlineXMark } from "react-icons/hi2";
import { getStoredUser, logout, updateStoredUser } from "../../lib/auth";
import { authApi } from "../../api/api";
import { Avatar, cx } from "../ui";
import Logo from "../Logo";
import NotificationBell from "./NotificationBell";
import type { User } from "../../types/type";
import ThemeToggle from "../ThemeToggle";

export type NavItem = { to: string; label: string; icon: ComponentType<{ size?: number; className?: string }>; end?: boolean };

const ROLE_LABEL: Record<string, string> = { user: "Talaba", mentor: "Mentor", superadmin: "Superadmin", admin: "Admin" };

export default function DashboardLayout({ nav, title, roleLabel }: { nav: NavItem[]; title: string; roleLabel?: string }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(getStoredUser());

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    window.addEventListener("devready:user", sync);
    return () => window.removeEventListener("devready:user", sync);
  }, []);

  useEffect(() => {
    authApi
      .me()
      .then((fresh) => updateStoredUser(fresh))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  const home = nav[0]?.to || "/";

  /* Qorong'i "night" sidebar (LexieLingua): faol bo'lim — oq pill, ikon brend rangida */
  const sidebar = (
    <div className="relative z-[1] flex flex-col h-full">
      <div className="px-3 pt-1 pb-7">
        <Logo to={home} onDark />
      </div>
      <p className="px-3 mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">{title}</p>
      <nav className="flex flex-col gap-1 flex-1 overflow-y-auto -mx-1 px-1 [scrollbar-width:none]" data-stagger>
        {nav.map((item, i) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={{ animationDelay: `${80 + i * 35}ms` }}
              className={({ isActive }) =>
                cx(
                  "group pane-in flex items-center gap-3 h-11 px-3.5 rounded-full text-[14.5px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive
                    ? "bg-white text-night font-semibold shadow-[0_8px_24px_-12px_rgba(37, 99, 235,0.65)]"
                    : "text-white/65 hover:bg-white/[0.07] hover:text-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={cx(
                      "shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                      isActive ? "text-brand scale-110" : "group-hover:translate-x-0.5",
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand pop" aria-hidden />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="pt-4 mt-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-2.5 py-2 rounded-2xl bg-white/[0.06] border border-white/[0.08]">
          <Avatar name={user?.fullName} src={user?.avatar} size={36} />
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-white truncate">{user?.fullName || "Foydalanuvchi"}</p>
            <p className="text-[11.5px] text-white/50 truncate">
              {roleLabel || ROLE_LABEL[user?.role || "user"]}
              {!roleLabel && user?.direction ? ` · ${user.direction}` : ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-2 w-full flex items-center gap-3 h-10 px-3.5 rounded-full text-[14.5px] text-white/60 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
        >
          <HiOutlineArrowRightOnRectangle size={18} /> Chiqish
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-paper text-ink lg:flex">
      <aside className="hidden lg:block w-[264px] shrink-0 h-dvh sticky top-0 bg-night dark:border-r dark:border-white/[0.06] px-3.5 py-6 overflow-hidden">
        <span className="brand-glow glow-pulse pointer-events-none absolute -top-24 -left-16 w-72 h-72" aria-hidden />
        {sidebar}
      </aside>

      {/* Silliq slide-in mobil drawer */}
      <div
        className={cx(
          "lg:hidden fixed inset-0 z-50 transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div className="absolute inset-0 bg-night/45 backdrop-blur-[3px]" onClick={() => setOpen(false)} />
        <aside
          className={cx(
            "absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-night px-3.5 py-6 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-3 top-4 w-9 h-9 inline-flex items-center justify-center rounded-full text-white/70 hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Menyuni yopish"
          >
            <HiOutlineXMark size={22} />
          </button>
          {sidebar}
        </aside>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 h-16 bg-paper/80 backdrop-blur-2xl border-b border-line/70 flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="w-10 h-10 -ml-2 inline-flex items-center justify-center rounded-full text-ink hover:bg-mist transition-colors cursor-pointer"
              aria-label="Menyuni ochish"
            >
              <HiOutlineBars3 size={22} />
            </button>
            <Logo to={home} />
          </div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <NotificationBell />
          </div>
        </header>
        <main key={location.pathname} className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 pt-7 pb-14 page-enter motion-page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
