import { Link } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";

function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16 bg-white">
      <div className="text-center max-w-lg">
        <h1 className="text-8xl font-extrabold text-blue-600">404</h1>

        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-5">
          Page Not Found
        </h2>

        <p className="text-slate-500 mt-4 leading-7">
          Sorry, the page you're looking for doesn't exist or may have been
          moved.
        </p>

        <div className="flex flex-wrap justify-center gap-4 mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 px-6 py-3 rounded-lg font-semibold transition"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
