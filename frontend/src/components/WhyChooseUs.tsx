import { ShieldCheck, Wallet, Recycle, ShoppingBag } from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Quality Choices",
    description:
      "Discover carefully presented pre-owned products and make informed buying decisions.",
  },
  {
    icon: Wallet,
    title: "Better Prices",
    description:
      "Find great deals on products you love without paying full retail prices.",
  },
  {
    icon: Recycle,
    title: "Sustainable Shopping",
    description:
      "Give useful products a second life and help reduce unnecessary waste.",
  },
  {
    icon: ShoppingBag,
    title: "Easy Marketplace",
    description:
      "Browse, buy and list pre-owned products through one simple marketplace.",
  },
];

function WhyChooseUs() {
  return (
    <section className="bg-slate-50 py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-blue-600 text-sm font-semibold mb-2">
            THE REGEAR ADVANTAGE
          </p>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Why Choose ReGear?
          </h2>

          <p className="text-slate-500 mt-3 leading-7">
            A smarter marketplace that makes buying and selling pre-owned
            products simple and rewarding.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="bg-white border border-slate-200 rounded-xl p-7 hover:shadow-md hover:border-blue-200 transition"
              >
                <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-6">
                  <Icon size={27} />
                </div>

                <h3 className="text-lg font-semibold text-slate-900">
                  {benefit.title}
                </h3>

                <p className="text-sm text-slate-500 leading-7 mt-3">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
