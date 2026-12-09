import { Link } from "react-router-dom";
import { ArrowRight, Recycle } from "lucide-react";

function CTA() {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="relative overflow-hidden bg-blue-600 rounded-2xl px-8 py-14 sm:px-14 lg:px-20 text-center">
          <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-white/10" />

          <div className="relative max-w-2xl mx-auto">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white/15 text-white mb-6">
              <Recycle size={28} />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Ready to Give Your Products a New Life?
            </h2>

            <p className="text-blue-100 mt-5 leading-7">
              Join ReGear today. Discover great deals or turn your unused
              products into something valuable.
            </p>

            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 bg-white text-blue-600 hover:bg-blue-50 font-semibold px-6 py-3.5 rounded-lg transition"
              >
                Join ReGear
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/products"
                className="inline-flex items-center border border-white/50 text-white hover:bg-white/10 font-semibold px-6 py-3.5 rounded-lg transition"
              >
                Explore Products
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTA;
