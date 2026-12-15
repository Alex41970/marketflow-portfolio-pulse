import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/press")({ beforeLoad: () => { throw redirect({ to: "/about", replace: true, statusCode: 301 }); } });
