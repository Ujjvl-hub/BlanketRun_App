import { APP_NAME, USE_MOCK } from "../../data/constants";

export default function Header() {
  return (
    <header className="border-b border-border bg-nav">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
        <h1 className="text-lg font-semibold text-text">{APP_NAME}</h1>
        {USE_MOCK ? (
          <p className="rounded-full bg-priority/20 px-2.5 py-0.5 text-xs font-medium text-priority">
            Demo data, resets on refresh
          </p>
        ) : (
          <p className="hidden text-sm text-muted sm:block">
            Blankets and jackets, from collection point to shelter
          </p>
        )}
      </div>
    </header>
  );
}
