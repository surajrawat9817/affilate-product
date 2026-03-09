import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { EmptyState } from "../components/common/EmptyState.jsx";
import { Loader } from "../components/common/Loader.jsx";
import { Pagination } from "../components/common/Pagination.jsx";
import { Seo } from "../components/common/Seo.jsx";
import { ProductFormModal } from "../components/admin/ProductFormModal.jsx";
import { useDebounce } from "../hooks/useDebounce.js";
import { categoryService } from "../services/categoryService.js";
import { productService } from "../services/productService.js";
import { formatDate, formatReadableNumber } from "../utils/formatters.js";

export function AdminProductsPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const debouncedSearch = useDebounce(search);

  const loadCategories = async () => {
    const response = await categoryService.getCategories();
    setCategories(response.data);
  };

  const loadProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await productService.getAdminProducts({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        category: categoryFilter || undefined,
      });
      setProducts(response.data);
      setMeta(response.meta);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load products.");
      setProducts([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories().catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    loadProducts();
  }, [debouncedSearch, page, categoryFilter]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
        setNotice("Product updated successfully.");
      } else {
        await productService.createProduct(formData);
        setNotice("Product created successfully.");
      }

      setModalOpen(false);
      setEditingProduct(null);
      setPage(1);
      await loadProducts();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    const confirmed = window.confirm("Delete this product?");

    if (!confirmed) {
      return;
    }

    try {
      await productService.deleteProduct(productId);
      setNotice("Product deleted.");
      await loadProducts();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete product.");
    }
  };

  const handleCreateCategory = async (event) => {
    event.preventDefault();

    if (!categoryName.trim()) {
      return;
    }

    try {
      await categoryService.createCategory({ name: categoryName.trim() });
      setCategoryName("");
      setNotice("Category created.");
      await loadCategories();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create category.");
    }
  };

  return (
    <>
      <Seo
        title="Manage Products | AffiFlow"
        description="Admin product management for the affiliate platform."
        path="/admin/products"
      />

      <div>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-300">
              Catalog admin
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold text-white">
              Product management
            </h1>
            <p className="mt-3 max-w-3xl text-slate-400">
              Create, edit, delete, and categorize products while controlling affiliate
              redirects and image uploads.
            </p>
          </div>

          <button
            type="button"
            className="btn-primary gap-2 self-start"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
          >
            <Plus size={18} />
            Add product
          </button>
        </div>

        {notice ? (
          <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {notice}
          </div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="mt-8 grid gap-4 xl:grid-cols-[1fr_320px]">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
              <input
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                placeholder="Search products"
                className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white outline-none"
              />
              <select
                value={categoryFilter}
                onChange={(event) => {
                  setPage(1);
                  setCategoryFilter(event.target.value);
                }}
                className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white outline-none"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <Loader label="Loading products..." />
            ) : products.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  title="No products available"
                  description="Create a product to start driving affiliate traffic."
                />
              </div>
            ) : (
              <>
                <div className="mt-6 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-slate-400">
                      <tr>
                        <th className="pb-4 font-semibold">Product</th>
                        <th className="pb-4 font-semibold">Category</th>
                        <th className="pb-4 font-semibold">Clicks</th>
                        <th className="pb-4 font-semibold">Created</th>
                        <th className="pb-4 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td className="py-4">
                            <div className="flex items-center gap-4">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-16 w-16 rounded-2xl object-cover"
                              />
                              <div>
                                <p className="font-semibold text-white">{product.name}</p>
                                <p className="mt-1 text-slate-400">{product.slug}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-slate-300">{product.category?.name}</td>
                          <td className="py-4 text-slate-300">
                            {formatReadableNumber(product.clickCount)}
                          </td>
                          <td className="py-4 text-slate-300">{formatDate(product.createdAt)}</td>
                          <td className="py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                className="rounded-full border border-white/10 px-4 py-2 font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setModalOpen(true);
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-full border border-red-400/20 px-4 py-2 font-semibold text-red-200 transition hover:bg-red-500/10"
                                onClick={() => handleDelete(product.id)}
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={meta?.page || 1}
                  totalPages={meta?.totalPages || 1}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>

          <aside className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-display text-2xl font-semibold text-white">Quick category add</h2>
            <p className="mt-2 text-sm text-slate-400">
              Create categories without leaving product management.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleCreateCategory}>
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="Category name"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white outline-none"
              />
              <button type="submit" className="btn-primary w-full">
                Add category
              </button>
            </form>

            <div className="mt-6 space-y-3">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="rounded-2xl border border-white/10 px-4 py-3 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{category.name}</span>
                    <span className="text-slate-400">{category.productCount} products</span>
                  </div>
                  <p className="mt-1 text-slate-500">{category.slug}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <ProductFormModal
          isOpen={isModalOpen}
          categories={categories}
          product={editingProduct}
          isSubmitting={saving}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSubmit={handleSubmit}
        />
      </div>
    </>
  );
}

