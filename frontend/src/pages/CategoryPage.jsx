import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { EmptyState } from "../components/common/EmptyState.jsx";
import { Loader } from "../components/common/Loader.jsx";
import { Pagination } from "../components/common/Pagination.jsx";
import { Seo } from "../components/common/Seo.jsx";
import { ProductCard } from "../components/public/ProductCard.jsx";
import { SearchFilters } from "../components/public/SearchFilters.jsx";
import { useDebounce } from "../hooks/useDebounce.js";
import { categoryService } from "../services/categoryService.js";
import { productService } from "../services/productService.js";

export function CategoryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    let ignore = false;

    categoryService
      .getCategories()
      .then((response) => {
        if (!ignore) {
          setCategories(response.data);
        }
      })
      .catch(() => {
        if (!ignore) {
          setCategories([]);
        }
      });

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
          category: slug,
          page,
          limit: 9,
          sort,
          search: debouncedSearch || undefined,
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
  }, [debouncedSearch, page, slug, sort]);

  const activeCategory = useMemo(
    () => categories.find((category) => category.slug === slug),
    [categories, slug],
  );

  return (
    <>
      <Seo
        title={`${activeCategory?.name || "Category"} | AffiFlow`}
        description={`Browse curated ${activeCategory?.name || ""} affiliate products.`}
        path={`/category/${slug}`}
      />

      <section className="section-shell py-14">
        <div className="card-surface bg-hero-grid p-8 md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">
            Category view
          </p>
          <h1 className="mt-3 font-display text-5xl font-bold text-ink">
            {activeCategory?.name || "Products"}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Explore products in this category and jump into a dedicated product page for
            deeper details before redirecting to the affiliate partner.
          </p>
          <div className="mt-6">
            <Link to="/" className="btn-secondary">
              Back to all categories
            </Link>
          </div>
        </div>

        <div className="mt-8">
          <SearchFilters
            search={search}
            onSearchChange={(value) => {
              setPage(1);
              setSearch(value);
            }}
            selectedCategory={slug}
            onCategoryChange={(value) => navigate(value ? `/category/${value}` : "/")}
            sort={sort}
            onSortChange={(value) => {
              setPage(1);
              setSort(value);
            }}
            categories={categories}
          />
        </div>

        {loading ? (
          <Loader label="Loading category products..." />
        ) : products.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No products in this category yet"
              description="The category exists, but nothing matched the active filters."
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
