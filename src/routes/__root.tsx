import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBrand, rebrandText } from "@/lib/useBrand";
import { useRouterState } from "@tanstack/react-router";
import { btn } from "@/components/site/ui";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-center text-navy-foreground">
      <p className="label-caps text-gold-soft">Error 404</p>
      <h1 className="display mt-6 max-w-3xl text-5xl text-balance md:text-7xl">This page could not be found</h1>
      <p className="mt-6 max-w-md text-[17px] leading-relaxed text-navy-muted">The address may have changed, or the page may have been withdrawn.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link to="/" className={btn("gold", "lg")}>Return home</Link>
        <Link to="/help" className={btn("light", "lg")}>Help center</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong. Try again or head home.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Try again</button>
          <a href="/" className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Panama Holdings Ventura — Istmo Private Bank" },
      { name: "description", content: "Private banking from Panama City: accounts in dollars, balboas and euros, fixed-term deposits and a named banker." },
      { property: "og:title", content: "Panama Holdings Ventura — Istmo Private Bank" },
      { property: "og:description", content: "Private banking from Panama City: accounts in dollars, balboas and euros, fixed-term deposits and a named banker." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&display=swap" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);
  return (
    <QueryClientProvider client={queryClient}>
      <BrandTitleSync />
      <Outlet />
      <Toaster />
    </QueryClientProvider>
  );
}

/** Applies the admin-configured brand to the browser tab title after each navigation. */
function BrandTitleSync() {
  const b = useBrand();
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const apply = () => { const t = rebrandText(document.title, b); if (t !== document.title) document.title = t; };
    apply();
    const id = window.setTimeout(apply, 50);
    return () => window.clearTimeout(id);
  }, [b.name, b.suffix, path]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
