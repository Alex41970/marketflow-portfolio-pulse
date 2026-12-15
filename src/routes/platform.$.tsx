import { createFileRoute } from "@tanstack/react-router";

// Catches old sub-pages; the parent route redirects before this renders.
export const Route = createFileRoute("/platform/$")({ component: () => null });
