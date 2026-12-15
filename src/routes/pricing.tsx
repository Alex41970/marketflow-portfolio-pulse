import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired with the move to private banking; old links land on the current site.
export const Route = createFileRoute("/pricing")({ beforeLoad: () => { throw redirect({ to: "/fees", replace: true, statusCode: 301 }); } });
