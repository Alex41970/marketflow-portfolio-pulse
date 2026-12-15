import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/platform/$")({ beforeLoad: () => { throw redirect({ to: "/online-banking", replace: true, statusCode: 301 }); } });
