
import { NavLink, Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

const navigationItems = [
  {
    label: "Submit Assignment",
    path: "/dashboard/submit",
    icon: "file-plus-2",
  },
  {
    label: "Assignment History",
    path: "/dashboard/history",
    icon: "history",
  },
  {
    label: "Writing Samples",
    path: "/dashboard/writing-samples",
    icon: "book-open",
  },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F0EDF6] text-slate-800 transition-colors duration-300 dark:bg-[#201E2C] dark:text-slate-100">
      <Navbar />

      {/* Dashboard content */}
      <main className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-6 px-5 py-7 transition-colors duration-300 sm:px-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-8 lg:px-10 lg:py-10">
        {/* Left workspace */}
        <section className="min-w-0">
          <div className="min-h-[650px]">
            <Outlet />
          </div>
        </section>

        {/* Right navigation box */}
        <aside className="order-first lg:order-last lg:mt-[76px] lg:-translate-x-[clamp(0px,8.3vw,150px)]">
          <div className="rounded-2xl border border-[#D2C6E2] bg-[#E0D8EC] p-4 shadow-[0_8px_30px_rgba(35,30,55,0.06)] transition-colors duration-300 dark:border-slate-700/60 dark:bg-[#252331]">
            <nav className="flex flex-col gap-2">
              {navigationItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-[#8271B8] text-white shadow-md shadow-[#8271B8]/20"
                        : "text-slate-600 hover:bg-[#F0ECF8] hover:text-[#8271B8] dark:text-slate-300 dark:hover:bg-[#393348] dark:hover:text-[#B7A8EB]"
                    }`
                  }
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/5">
                    {item.icon === "file-plus-2" && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                        <path d="M12 18v-6" />
                        <path d="M9 15h6" />
                      </svg>
                    )}

                    {item.icon === "history" && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                        <path d="M3 3v5h5" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                    )}

                    {item.icon === "book-open" && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="19"
                        height="19"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 7v14" />
                        <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-3a4 4 0 0 0-4 2 4 4 0 0 0-4-2H5a2 2 0 0 1-2-2z" />
                      </svg>
                    )}
                  </span>

                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
      </main>

      <Footer />
    </div>
  );
}
