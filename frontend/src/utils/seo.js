const siteUrl = (import.meta.env.VITE_SITE_URL || "http://localhost:5173").replace(
  /\/$/,
  "",
);

export const buildCanonicalUrl = (path = "/") => `${siteUrl}${path}`;

export const buildProductStructuredData = (product) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  description: product.description,
  image: [product.image],
  category: product.category?.name,
  brand: {
    "@type": "Brand",
    name: "AffiFlow",
  },
  offers: {
    "@type": "Offer",
    availability: "https://schema.org/InStock",
    priceCurrency: "USD",
    price: "0",
    url: buildCanonicalUrl(`/product/${product.slug}`),
  },
});

