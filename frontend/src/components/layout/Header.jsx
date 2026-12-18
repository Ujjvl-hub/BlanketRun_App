
import { USE_MOCK } from "../../data/constants";
import logo from "../../assets/blanket-run-logo.svg";

export default function Header() {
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
          <p className="hidden text-xs text-[#71869D] lg:block">
            From collection point to shelter.
          </p>

          {/* Demo mode indicator */}
          {USE_MOCK ? (
            <div className="flex items-center gap-2 rounded-full border border-[#E8A64A]/20 bg-[#E8A64A]/10 px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[#E8A64A] shadow-[0_0_8px_#E8A64A]" />
              <span className="text-xs font-semibold text-[#E8A64A]">
                Demo Mode
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-[#27B889]/20 bg-[#163E38] px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[#27B889]" />
              <span className="text-xs font-semibold text-[#63D6A6]">
                Platform
              </span>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}
