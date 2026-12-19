import { NavLink } from "react-router-dom";
import { getNavItems } from "../../data/constants";
import { useAuth } from "../../context/AuthContext";
import logoIcon from "../../assets/blanket-run-icon.svg";

const NAV_ICONS = {
  "/": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  "/stock": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m4 7 8-4 8 4-8 4-8-4Z" />
      <path d="m4 12 8 4 8-4M4 17l8 4 8-4" />
    </svg>
  ),
  "/shelters": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9M9 20v-7h6v7" />
    </svg>
  ),
  "/pickups": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 6h11v11H3zM14 10h4l3 4v3h-7z" />
      <circle cx="7.5" cy="19" r="2" />
      <circle cx="17.5" cy="19" r="2" />
    </svg>
  ),
  "/my-pickups": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </svg>
  ),
  "/ai-desk": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
      <path d="m19 14 1.2 2.2L22 17l-1.8.8L19 20l-1.2-2.2L16 17l1.8-.8L19 14Z" />
    </svg>
  ),
};

export default function Sidebar() {
  const { user } = useAuth();
  const navItems = getNavItems(user?.role);

  return (
    <aside className="flex flex-col border-b border-[#263B52] bg-[#12243A] md:min-h-full md:border-b-0 md:border-r">

      {/* Navigation heading */}
      <div className="hidden px-5 pb-4 pt-6 md:block">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#71869D]">
          Workspace
        </p>
      </div>

      {/* Navigation items */}
      <nav aria-label="Main navigation" className="flex-1">
        <ul className="flex gap-2 overflow-x-auto px-3 py-3 md:flex-col md:px-3 md:py-1">
          {navItems.map((item) => (
            <li key={item.to} className="shrink-0">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-[#163E38] text-[#63D6A6] shadow-sm"
                      : "text-[#91A4B9] hover:bg-[#1B3046] hover:text-[#E7EDF5]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#27B889]" />
                    )}

                    <span className="h-5 w-5 shrink-0">
                      {NAV_ICONS[item.to]}
                    </span>

                    <span className="whitespace-nowrap">
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sidebar footer */}
      <div className="hidden border-t border-[#263B52] p-4 md:block">
        <div className="rounded-xl bg-[#1B3046] p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#163E38] p-1">
              <img
                src={logoIcon}
                alt="Blanket Run"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#E7EDF5]">
                Blanket Run
              </p>
              <p className="text-[10px] text-[#91A4B9]">
                Social impact platform
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#27B889]" />
            <span className="text-[10px] text-[#91A4B9]">
              Platform active
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}