
export default function Footer() {
  return (
    <footer className="border-t border-[#655395] bg-[#7563AA] px-5 py-5 transition-colors duration-300 sm:px-8">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex flex-col items-center sm:items-start">
          <p className="text-sm font-semibold tracking-tight text-white">
            Origyn<span className="text-[#D9D0EF]">.</span>
          </p>

          <p className="text-xs font-normal text-white/55">
            Assignment Integrity Platform
          </p>
        </div>

        <p className="text-xs text-white/75">
          © 2026 Origyn. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
