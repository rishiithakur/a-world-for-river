// Middleware already blocks every path except the configured secret slug,
// so in practice this component never renders. It exists only so `next build`
// has a valid root route.
export default function RootPage() {
  return null;
}
