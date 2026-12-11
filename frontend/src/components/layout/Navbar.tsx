
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  const [profileOpen, setProfileOpen] = useState(false);

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("origyn-theme") === "dark"
  );

  const fullName = user?.full_name || "User";
  const email = user?.email || "";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("origyn-theme", isDark ? "dark" : "light");
  }, [isDark]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD5E9] bg-[#E8E2F0]/95 backdrop-blur transition-colors duration-300 dark:border-slate-700/60 dark:bg-[#252331]/95">
      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Logo */}
        <NavLink
          to="/dashboard/submit"
          className="text-2xl font-semibold tracking-tight text-[#8271B8] dark:text-[#B7A8EB] lg:ml-[clamp(0px,8.3vw,150px)]"
        >
          Origyn<span className="text-[#B7A8EB]">.</span>
        </NavLink>

        {/* Profile and theme toggle */}
        <div className="flex items-center gap-3 lg:mr-[clamp(0px,15vw,500px)] lg:translate-x-8">
          {/* Profile dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((current) => !current)}
              onBlur={(event) => {
                const nextFocused = event.relatedTarget as Node | null;

                if (
                  !event.currentTarget.parentElement?.contains(nextFocused)
                ) {
                  setProfileOpen(false);
                }
              }}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#B7A8EB] bg-[#8271B8] text-sm font-semibold text-white shadow-sm transition hover:scale-105"
            >
              {initials || "U"}
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-[#D2C6E2] bg-[#F8F6FB] shadow-[0_12px_35px_rgba(35,30,55,0.14)] transition-colors duration-300 dark:border-slate-700/70 dark:bg-[#252331]">
                {/* User information */}
                <div className="border-b border-[#DDD5E9] bg-[#EAE5F2] px-4 py-4 dark:border-slate-700/70 dark:bg-[#2B2938]">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                    {fullName}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    {email}
                  </p>
                </div>

                <div className="p-2">
                  {/* Account information */}
                  <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors dark:text-slate-300">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAE5F2] text-[#8271B8] dark:bg-[#393348] dark:text-[#B7A8EB]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 21a7 7 0 0 1 14 0" />
                      </svg>
                    </span>

                    <div>
                      <p className="font-medium text-slate-800 dark:text-white">
                        Profile
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Account information
                      </p>
                    </div>
                  </div>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/30">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <path d="M16 17l5-5-5-5" />
                        <path d="M21 12H9" />
                      </svg>
                    </span>

                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={() => setIsDark((current) => !current)}
            aria-label={
              isDark ? "Switch to light mode" : "Switch to dark mode"
            }
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-2 flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-[#F0ECF8] hover:text-[#8271B8] dark:text-slate-300 dark:hover:bg-[#393348] dark:hover:text-[#B7A8EB]"
          >
            {isDark ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.42 1.42" />
                <path d="m17.65 17.65 1.42 1.42" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.35 17.65-1.42 1.42" />
                <path d="m19.07 4.93-1.42-1.42" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.463.402.807a6.5 6.5 0 0 0 8.268 8.268c.344-.215.829-.003.803.397z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
