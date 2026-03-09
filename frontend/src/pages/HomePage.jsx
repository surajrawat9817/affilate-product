import { useEffect, useState } from "react";
import { Flame, Grid2x2Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState } from "../components/common/EmptyState.jsx";
import { Loader } from "../components/common/Loader.jsx";
import { Pagination } from "../components/common/Pagination.jsx";
import { Seo } from "../components/common/Seo.jsx";
import { ProductCard } from "../components/public/ProductCard.jsx";
import { SearchFilters } from "../components/public/SearchFilters.jsx";
import { TrendingSlideshow } from "../components/public/TrendingSlideshow.jsx";
import { useDebounce } from "../hooks/useDebounce.js";
import { categoryService } from "../services/categoryService.js";
import { productService } from "../services/productService.js";

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    let ignore = false;

    const loadStaticData = async () => {
      try {
        const [categoriesResponse, trendingResponse] = await Promise.all([
          categoryService.getCategories(),
          productService.getTrendingProducts(4),
        ]);

        if (!ignore) {
          setCategories(categoriesResponse.data);
          setTrendingProducts(trendingResponse.data);
        }
      } catch (_error) {
        if (!ignore) {
          setCategories([]);
          setTrendingProducts([]);
        }
      }
    };

    loadStaticData();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadProducts = async () => {
      setLoading(true);

      try {
        const response = await productService.getProducts({
          page,
          limit: 9,
          sort,
          search: debouncedSearch || undefined,
          category: selectedCategory || undefined,
        });

        if (!ignore) {
          setProducts(response.data);
          setMeta(response.meta);
        }
      } catch (_error) {
        if (!ignore) {
          setProducts([]);
          setMeta(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, page, selectedCategory, sort]);

  return (
    <>
      <Seo
        title="AffiFlow | Affiliate Product Listing Platform"
        description="Browse trending affiliate products with category filters, search, pagination, and SEO-friendly product pages."
        path="/"
      />

      <section id="spotlight" className="section-shell py-12 md:py-20">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_320px] xl:items-start">
          <TrendingSlideshow items={trendingProducts} />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <Flame className="text-brand-300" size={24} />
              <p className="mt-10 text-sm uppercase tracking-[0.18em] text-slate-400">
                Trending products
              </p>
              <p className="mt-2 font-display text-4xl font-bold">
                {trendingProducts.length || 0}
              </p>
            </div>
            <div className="rounded-3xl bg-teal-900 p-6 text-white">
              <Grid2x2Plus size={24} />
              <p className="mt-10 text-sm uppercase tracking-[0.18em] text-teal-100/70">
                Active categories
              </p>
              <p className="mt-2 font-display text-4xl font-bold">{categories.length || 0}</p>
            </div>
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:col-span-2 xl:col-span-1">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                Popular categories
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {categories.slice(0, 6).map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${category.slug}`}
                    className="rounded-full bg-stone-50 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:text-brand-700"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="section-shell py-10 md:py-14">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">
              Catalog
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink">
              Browse products
            </h2>
          </div>
          <p className="max-w-2xl text-base text-slate-600">
            Search, filter by category, and sort by popularity to surface the best
            performing affiliate offers.
          </p>
        </div>

        <div className="mt-8">
          <SearchFilters
            search={search}
            onSearchChange={(value) => {
              setPage(1);
              setSearch(value);
            }}
            selectedCategory={selectedCategory}
            onCategoryChange={(value) => {
              setPage(1);
              setSelectedCategory(value);
            }}
            sort={sort}
            onSortChange={(value) => {
              setPage(1);
              setSort(value);
            }}
            categories={categories}
          />
        </div>

        {loading ? (
          <Loader label="Loading products..." />
        ) : products.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No products matched your filters"
              description="Try changing the search query, sort order, or category selection."
            />
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <Pagination
              currentPage={meta?.page || 1}
              totalPages={meta?.totalPages || 1}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </>
  );
}
