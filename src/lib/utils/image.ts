// Articles created without a real photo were given one of a handful of
// generic, shared "no photo available" cover graphics (one per category,
// e.g. /images/articles/politics.svg) instead of an actual picture. Those
// aren't a real supporting image for the story, so every listing and the
// hero treat them the same as having no image at all: only genuinely
// photographed stories ever show a visual, and a newly admin-uploaded real
// photo always takes over.
const GENERIC_PLACEHOLDER_IMAGE = /^\/images\/articles\/[a-z0-9-]+\.svg$/i;

export function hasRealPhoto(url?: string | null): url is string {
  return !!url && !GENERIC_PLACEHOLDER_IMAGE.test(url);
}
