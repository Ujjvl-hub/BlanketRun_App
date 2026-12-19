import { USE_MOCK } from "../../data/constants";
import { useAuth } from "../../context/AuthContext";
import { ROLES } from "../../services/authService";
import logo from "../../assets/blanket-run-logo.svg";

const ROLE_LABELS = {
  [ROLES.DONOR]: "Donor",
  [ROLES.SHELTER]: "Shelter",
};

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#263B52] bg-[#0B1726]/95 backdrop-blur-xl">
      <div className="flex min-h-[72px] items-center justify-between gap-4 px-4 md:px-7">

        {/* Brand logo */}
        <div className="flex min-w-0 items-center">
          <img
            src={logo}
            alt="Blanket Run - Warmth Where It Matters"
            className="h-auto w-[190px] object-contain sm:w-[220px] md:w-[250px]"
          />
        </div>

        {/* Right section */}
        <div className="flex shrink-0 items-center gap-3">

          {/* Platform description */}
          <p className="hidden text-xs text-[#71869D] xl:block">
            From collection point to shelter.
          </p>

          {/* Demo mode indicator */}
          {USE_MOCK ? (
            <div className="hidden items-center gap-2 rounded-full border border-[#E8A64A]/20 bg-[#E8A64A]/10 px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#E8A64A] shadow-[0_0_8px_#E8A64A]" />
              <span className="text-xs font-semibold text-[#E8A64A]">
                Demo Mode
              </span>
            </div>
          ) : (
            <div className="hidden items-center gap-2 rounded-full border border-[#27B889]/20 bg-[#163E38] px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#27B889]" />
              <span className="text-xs font-semibold text-[#63D6A6]">
                Platform
              </span>
            </div>
          )}

          {/* Signed-in user */}
          {user && (
            <div className="flex items-center gap-3 border-l border-[#263B52] pl-3">
              <div className="min-w-0 text-right">
                <p className="hidden max-w-[160px] truncate text-sm font-semibold text-[#E7EDF5] md:block">
                  {user.name}
                </p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#63D6A6]">
                  {ROLE_LABELS[user.role] ?? user.role}
                </p>
              </div>

              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-2 rounded-lg border border-[#263B52] px-3 py-2 text-xs font-semibold text-[#91A4B9] transition-colors hover:bg-[#1B3046] hover:text-[#E7EDF5]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="m16 17 5-5-5-5M21 12H9" />
                </svg>
                <span className="hidden sm:inline">Log out</span>
                <span className="sr-only sm:hidden">Log out</span>
              </button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}