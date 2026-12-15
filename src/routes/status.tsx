import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/status")({ beforeLoad: () => { throw redirect({ to: "/help", replace: true, statusCode: 301 }); } });
