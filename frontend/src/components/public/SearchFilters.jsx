import { Search } from "lucide-react";

export function SearchFilters({
  search,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sort,
  onSortChange,
  categories,
}) {
  return (
    <div className="card-surface grid gap-4 p-5 lg:grid-cols-[1.6fr_1fr_220px]">
      <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
        <Search className="text-brand-500" size={18} />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search products, categories, or use-cases"
          className="w-full border-none bg-transparent text-base text-ink outline-none"
        />
      </label>

      <select
        value={selectedCategory}
        onChange={(event) => onCategoryChange(event.target.value)}
        className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-slate-700 outline-none"
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.slug}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
        className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-slate-700 outline-none"
      >
        <option value="newest">Newest</option>
        <option value="popular">Most Clicked</option>
        <option value="name">A-Z</option>
        <option value="trending">Trending</option>
      </select>
    </div>
  );
}

