import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api, { resolveImageUrl } from '../../services/api';
import { CategorySkeleton } from '../../components/Skeletons';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">All Categories</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Explore fresh groceries, pantry staples, personal care, and more.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {loading
          ? Array.from({ length: 12 }).map((_, i) => <CategorySkeleton key={i} />)
          : categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group bg-white rounded-3xl p-4 border border-neutral-200/70 hover:border-[#F7D51D] shadow-card hover:shadow-card-hover transition flex flex-col"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-[#F7F7F7] mb-3">
                  <img
                    src={resolveImageUrl(cat.image_url)}
                    alt={cat.name}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#111111]">{cat.name}</h2>
                <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{cat.description}</p>
                <div className="mt-auto pt-3 flex items-center justify-between text-xs font-bold">
                  <span className="bg-[#FFF9D6] text-[#111111] px-2.5 py-1 rounded-full">
                    {cat.product_count} products
                  </span>
                  <span className="text-[#0C831F] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                    Browse <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}
