import { useEffect, useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { EmptyState } from "../components/common/EmptyState.jsx";
import { Loader } from "../components/common/Loader.jsx";
import { Seo } from "../components/common/Seo.jsx";
import { ProductCard } from "../components/public/ProductCard.jsx";
import { productService } from "../services/productService.js";
import { buildRedirectUrl } from "../utils/redirect.js";
import { buildProductStructuredData } from "../utils/seo.js";

export function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadProduct = async () => {
      setLoading(true);

      try {
        const response = await productService.getProductBySlug(slug);

        if (!ignore) {
          setProduct(response.data.product);
          setRelatedProducts(response.data.relatedProducts);
          setError("");
        }
      } catch (_error) {
        if (!ignore) {
          setError("The requested product could not be found.");
          setProduct(null);
          setRelatedProducts([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (loading) {
    return <Loader label="Loading product details..." />;
  }

  if (!product) {
    return (
      <section className="section-shell py-20">
        <EmptyState
          title="Product not found"
          description={error}
          action={
            <Link to="/" className="btn-primary">
              Back to catalog
            </Link>
          }
        />
      </section>
    );
  }

  const seoDescription = product.shortDescription || product.description.slice(0, 160);

  return (
    <>
      <Seo
        title={`${product.name} | AffiFlow`}
        description={seoDescription}
        image={product.image}
        path={`/product/${product.slug}`}
        type="product"
        structuredData={buildProductStructuredData(product)}
      />

      <section className="section-shell py-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="card-surface overflow-hidden">
            <img
              src={product.image}
              alt={product.imageAlt || product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="card-surface p-8">
            <Link
              to={`/category/${product.category?.slug}`}
              className="inline-flex rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700"
            >
              {product.category?.name}
            </Link>

            <h1 className="mt-6 font-display text-5xl font-bold text-ink">{product.name}</h1>
            <p className="mt-6 text-lg text-slate-600">{product.description}</p>

            <div className="mt-8 grid gap-4 rounded-3xl bg-stone-50 p-5 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Slug
                </p>
                <p className="mt-2 font-semibold text-slate-800">{product.slug}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Redirect
                </p>
                <p className="mt-2 font-semibold text-slate-800">Tracked server-side</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  SEO page
                </p>
                <p className="mt-2 font-semibold text-slate-800">Canonical and OpenGraph</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={buildRedirectUrl(product.id)}
                className="btn-primary gap-2"
                rel="nofollow sponsored"
              >
                Buy Now
                <ExternalLink size={18} />
              </a>
              <Link to="/" className="btn-secondary gap-2">
                Browse more
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 ? (
          <div className="mt-14">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-700">
                  More to explore
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink">
                  Related products
                </h2>
              </div>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}

