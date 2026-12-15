import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/advisors")({ beforeLoad: () => { throw redirect({ to: "/private-banking", replace: true, statusCode: 301 }); } });
