import { $fetch } from "#build/fetch";

export const REGISTRATIONS_QUERY_KEYS = {
  root: ["registrations"] as const,
  bySlug: (slug: string) => [...REGISTRATIONS_QUERY_KEYS.root, slug] as const,
};

export const registrationBySlugQuery = defineQueryOptions((data: { slug: string }) => ({
  key: REGISTRATIONS_QUERY_KEYS.bySlug(data.slug),
  query: () =>
    $fetch(`/api/tournaments/${data.slug}/registration`, {
      method: "GET",
      headers: useRequestHeaders(["cookie"]),
    }),
  delay: 200,
  placeholderData: (prev) => prev,
}));
