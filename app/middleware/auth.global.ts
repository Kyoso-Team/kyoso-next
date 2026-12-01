export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === "/login") return;

  const { session } = useUserSession();

  if (!session.value) {
    clearIdentity();
    return navigateTo({ path: "/login", query: { redirect: to.fullPath } });
  }
});
