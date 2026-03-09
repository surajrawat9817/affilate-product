import slugify from "slugify";

export const slugifyText = (value) =>
  slugify(value || "", {
    lower: true,
    strict: true,
    trim: true,
  });

export const createUniqueSlug = async ({ exists, model, value, currentId }) => {
  const baseSlug = slugifyText(value) || "item";
  let slug = baseSlug;
  let suffix = 1;

  const doesExist =
    exists ||
    (async (candidateSlug) =>
      model.exists({
        slug: candidateSlug,
        ...(currentId ? { _id: { $ne: currentId } } : {}),
      }));

  while (await doesExist(slug, currentId)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
};

