
import { Outlet } from "react-router-dom";

import Header from "./Header";
import Sidebar from "./Sidebar";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-[#0B1726] text-[#E7EDF5] md:h-screen md:min-h-0">

      {/* Application Header */}
      <div className="shrink-0">
        <Header />
      </div>

      {/* Main Application Layout */}
      <div className="grid min-h-0 flex-1 md:grid-cols-[250px_minmax(0,1fr)]">

        {/* Fixed Sidebar */}
        <div className="md:h-full md:min-h-0 md:overflow-y-auto">
          <Sidebar />
        </div>

        {/* Independently Scrollable Main Content */}
        <main className="min-h-0 min-w-0 overflow-x-hidden bg-[#0B1726] p-4 md:h-full md:overflow-y-auto md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}
