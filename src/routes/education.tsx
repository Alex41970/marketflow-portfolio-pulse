import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/education")({ beforeLoad: () => { throw redirect({ to: "/insights", replace: true, statusCode: 301 }); } });
