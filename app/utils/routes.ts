export function isHomeRoute(path: string) {
  return ['/', '/home'].includes(path)
}

// Whether a route is an open story. app.vue reads the router's current route and pages/stories.vue its own page
// route, which update at different moments, so each passes in the route it means.
export function isStoryRoute(route: { name?: unknown }) {
  return route.name === 'stories-page'
}
