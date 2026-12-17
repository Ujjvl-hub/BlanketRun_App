import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6">
      <div className="text-center">
        <p className="text-sm font-semibold text-blue-700">404 error</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-slate-600">
          That page doesn’t exist. Head back to the dashboard.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        >
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;