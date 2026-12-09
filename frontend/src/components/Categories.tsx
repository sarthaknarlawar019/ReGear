import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Smartphone,
  Shirt,
  Footprints,
  Watch,
  ArrowUpRight,
} from "lucide-react";
import api from "../services/api";

const categoryIcons: Record<string, React.ElementType> = {
  Electronics: Smartphone,
  Fashion: Shirt,
  Footwear: Footprints,
  Accessories: Watch,
};

type Category = {
  id: number;
  name: string;
  slug: string;
};

function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data.data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-blue-600 text-sm font-semibold mb-2">
            FIND WHAT YOU NEED
          </p>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Shop by Category
          </h2>

          <p className="text-slate-500 mt-3">
            Explore pre-owned products across different categories.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => {
            const Icon = categoryIcons[category.name] || Smartphone;

            return (
              <Link
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                key={category.id}
                className="group flex items-center justify-between gap-4 p-6 rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md transition"
              >
                <div>
                  <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 mb-5 group-hover:bg-blue-600 group-hover:text-white transition">
                    <Icon size={24} />
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition">
                    {category.name}
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    Explore products
                  </p>
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-slate-400 group-hover:text-blue-600 transition self-start"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Categories;
