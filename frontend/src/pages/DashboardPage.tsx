
import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";
import Footer from "../components/layout/Footer";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#F0EDF6] text-slate-800 transition-colors duration-300 dark:bg-[#201E2C] dark:text-slate-100">
      <Navbar />

      <main className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-6 px-5 py-7 transition-colors duration-300 sm:px-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-8 lg:px-10 lg:py-10">
        {/* Left workspace */}
        <section className="min-w-0">
          <div className="min-h-[650px]">
            <Outlet />
          </div>
        </section>

        {/* Reusable right navigation */}
        <Sidebar />
      </main>

      <Footer />
    </div>
  );
}
