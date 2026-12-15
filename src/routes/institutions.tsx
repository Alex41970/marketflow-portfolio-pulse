import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/institutions")({ beforeLoad: () => { throw redirect({ to: "/business", replace: true, statusCode: 301 }); } });
