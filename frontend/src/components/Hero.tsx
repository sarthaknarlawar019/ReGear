import { Link } from "react-router-dom";
import { ArrowRight, Recycle, ShieldCheck, Tag } from "lucide-react";

function Hero() {
  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-14">
          <div>
            <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-sm font-semibold px-4 py-2 rounded-full mb-6">
              <Recycle size={16} /> A smarter way to shop
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
              Give pre-loved products a{" "}
              <span className="text-blue-600">new home.</span>
            </h1>

            <p className="text-slate-500 text-base sm:text-lg leading-8 mt-6 max-w-xl">
              Discover quality pre-owned products at great prices. Buy what you
              love, sell what you don't, and make every purchase more
              meaningful.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3.5 rounded-lg transition"
              >
                Explore Products
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center gap-2 border border-slate-300 hover:border-blue-600 hover:text-blue-600 text-slate-700 font-semibold px-6 py-3.5 rounded-lg transition"
              >
                Start Selling
              </Link>
            </div>

            <div className="flex flex-wrap gap-6 mt-10">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <ShieldCheck size={19} className="text-blue-600" />
                Shop smarter
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Tag size={19} className="text-blue-600" />
                Great value
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Recycle size={19} className="text-blue-600" />
                Reuse more
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-blue-100 rounded-[2rem] rotate-3"></div>

            <div className="relative overflow-hidden rounded-[2rem]">
              <img
                src="/images/hero-products.png"
                alt="Pre-owned products available on ReGear"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
