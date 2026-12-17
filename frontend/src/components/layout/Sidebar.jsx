import { NavLink } from "react-router-dom";
import { NAV_ITEMS } from "../../data/constants";

export default function Sidebar() {
  return (
    <nav aria-label="Main" className="border-b border-border bg-nav md:border-b-0 md:border-r">
      <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col md:p-3">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="shrink-0">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm ${
                  isActive
                    ? "bg-action/15 font-medium text-action"
                    : "text-muted hover:bg-card hover:text-text"
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
