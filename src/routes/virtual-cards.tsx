import { createFileRoute, redirect } from "@tanstack/react-router";

// Page retired; old links land on its successor.
export const Route = createFileRoute("/virtual-cards")({ beforeLoad: () => { throw redirect({ to: "/online-banking", hash: "cards", replace: true, statusCode: 301 }); } });
