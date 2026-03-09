import { useEffect, useState } from "react";
import { X } from "lucide-react";

const getInitialValues = (product, categories) => ({
  name: product?.name || "",
  shortDescription: product?.shortDescription || "",
  description: product?.description || "",
  categoryId: product?.category?.id || categories[0]?.id || "",
  redirectUrl: product?.redirectUrl || "",
  imageAlt: product?.imageAlt || "",
  imageUrl: product?.image || "",
  isTrending: Boolean(product?.isTrending),
});

export function ProductFormModal({
  isOpen,
  categories,
  product,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [values, setValues] = useState(getInitialValues(product, categories));
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(product?.image || "");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setValues(getInitialValues(product, categories));
    setSelectedFile(null);
    setPreviewUrl(product?.image || "");
  }, [categories, isOpen, product]);

  useEffect(() => {
    if (!selectedFile) {
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (key, value) => {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("shortDescription", values.shortDescription);
    formData.append("description", values.description);
    formData.append("categoryId", values.categoryId);
    formData.append("redirectUrl", values.redirectUrl);
    formData.append("imageAlt", values.imageAlt);
    formData.append("imageUrl", values.imageUrl);
    formData.append("isTrending", values.isTrending ? "true" : "false");

    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/80 p-4">
      <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-white">
              {product ? "Edit product" : "Create product"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Manage content, image upload, category mapping, and affiliate URL.
            </p>
          </div>
          <button
            type="button"
            className="rounded-full border border-white/10 p-2 text-slate-400 hover:text-white"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-slate-300">Product name</span>
            <input
              required
              value={values.name}
              onChange={(event) => handleChange("name", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-300">Category</span>
            <select
              required
              value={values.categoryId}
              onChange={(event) => handleChange("categoryId", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-300">Affiliate URL</span>
            <input
              required
              type="url"
              value={values.redirectUrl}
              onChange={(event) => handleChange("redirectUrl", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-slate-300">Short description</span>
            <textarea
              required
              rows={2}
              value={values.shortDescription}
              onChange={(event) => handleChange("shortDescription", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-semibold text-slate-300">Description</span>
            <textarea
              required
              rows={6}
              value={values.description}
              onChange={(event) => handleChange("description", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-300">Image upload</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
              className="w-full rounded-2xl border border-dashed border-white/15 bg-white/5 px-4 py-3 text-sm text-slate-300 outline-none"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-300">Image URL fallback</span>
            <input
              type="url"
              value={values.imageUrl}
              onChange={(event) => handleChange("imageUrl", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-semibold text-slate-300">Image alt text</span>
            <input
              value={values.imageAlt}
              onChange={(event) => handleChange("imageAlt", event.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
            />
          </label>

          <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={values.isTrending}
              onChange={(event) => handleChange("isTrending", event.target.checked)}
              className="h-4 w-4 rounded border-white/20"
            />
            Mark as trending
          </label>

          <div className="md:col-span-2">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={values.imageAlt || values.name}
                className="h-56 w-full rounded-3xl object-cover"
              />
            ) : (
              <div className="flex h-56 items-center justify-center rounded-3xl border border-dashed border-white/10 text-slate-500">
                Preview appears here
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 md:col-span-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : product ? "Update product" : "Create product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
