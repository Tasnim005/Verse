export const normalizeContent = (
  { text, attribution = '', metadata = {} },
  type,
  categoryId,
  userId
) => ({
  userId,
  categoryId,
  type,
  text,
  attribution,
  metadata,
  createdAt: Date.now(),
  updatedAt: Date.now()
});
