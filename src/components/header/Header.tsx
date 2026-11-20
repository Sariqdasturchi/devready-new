import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { HiOutlineBars3, HiOutlineXMark } from "react-icons/hi2";
import { menuList } from "../../config/config";
import { getStoredUser, getToken, homeForRole } from "../../lib/auth";
import Logo from "../Logo";
import ThemeToggle from "../ThemeToggle";

export default function Header() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = getToken() ? getStoredUser() : null;
  const cabinet = user ? homeForRole(user.role) : null;

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pill navigatsiya (LexieLingua): faol bo'lim — oq pill
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `h-8 px-3.5 inline-flex items-center rounded-full text-[14px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
      isActive
        ? "bg-surface text-ink font-semibold shadow-[0_1px_2px_rgba(11,11,20,0.08),0_0_0_1px_var(--color-line)]"
        : "text-ink-2 hover:text-ink hover:bg-surface/70"
    }`;

  return (
    <header
      className={`sticky top-0 z-50 backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? "bg-paper/80 border-b border-line/80 shadow-[0_6px_24px_-16px_rgba(15,23,42,0.12)]"
          : "bg-paper/40 border-b border-transparent"
      }`}
    >
      <nav className={`max-w-6xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-6 transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? "h-14" : "h-[72px]"}`}>
        <Logo />

        <ul className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-mist/80 border border-line/80 whitespace-nowrap pane-in">
          {menuList
            .filter((item) => item.path !== "/")
            .map((item) => (
              <li key={item.id}>
                <NavLink to={item.path} end={item.path === "/"} className={linkCls}>
                  {item.name}
                </NavLink>
              </li>
            ))}
        </ul>

        <div className="hidden lg:flex items-center gap-2 whitespace-nowrap">
          <ThemeToggle />
          {cabinet ? (
            <Link
              to={cabinet}
              className="h-10 px-5 inline-flex items-center rounded-full brand-gradient text-white text-sm font-semibold hover:opacity-95 shadow-[0_6px_18px_-6px_rgba(37, 99, 235,0.55)] active:scale-[0.98] transition-all duration-200"
            >
              Kabinetga o'tish
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="h-10 px-4 inline-flex items-center rounded-full text-sm font-semibold text-ink hover:bg-mist transition-colors duration-200"
              >
                Kirish
              </Link>
              <Link
                to="/register"
                className="h-10 px-5 inline-flex items-center rounded-full brand-gradient text-white text-sm font-semibold hover:opacity-95 shadow-[0_6px_18px_-6px_rgba(37, 99, 235,0.55)] active:scale-[0.98] transition-all duration-200"
              >
                Bepul boshlash
              </Link>
            </>
          )}
        </div>

        <div className="lg:hidden flex items-center gap-1 -mr-2">
          <ThemeToggle />
          <button
            type="button"
            className="p-2 rounded-full text-ink hover:bg-mist transition-colors cursor-pointer"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Menyuni yopish" : "Menyuni ochish"}
            aria-expanded={open}
          >
            {open ? <HiOutlineXMark size={24} /> : <HiOutlineBars3 size={24} />}
          </button>
        </div>
      </nav>

      {/* Silliq ochilib-yopiladigan mobil menyu */}
      <div
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "grid-rows-[1fr] opacity-100 border-t border-line" : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden bg-surface/95 backdrop-blur-xl">
          <div className="px-5 pb-6 pt-3">
            <ul className="flex flex-col gap-1">
              {menuList.map((item) => (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `block px-3.5 py-2.5 rounded-xl text-[16px] transition-colors ${
                        isActive ? "bg-brand-tint text-brand font-semibold" : "text-ink-2 hover:bg-mist hover:text-ink"
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {cabinet ? (
                <Link
                  to={cabinet}
                  className="col-span-2 h-12 inline-flex items-center justify-center rounded-full brand-gradient text-white font-semibold active:scale-[0.98] transition-all"
                >
                  Kabinetga o'tish
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="h-12 inline-flex items-center justify-center rounded-full border border-line bg-surface hover:border-brand/40 font-semibold text-ink transition-colors"
                  >
                    Kirish
                  </Link>
                  <Link
                    to="/register"
                    className="h-12 inline-flex items-center justify-center rounded-full brand-gradient text-white font-semibold active:scale-[0.98] transition-all"
                  >
                    Boshlash
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
