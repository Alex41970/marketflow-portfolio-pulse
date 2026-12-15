import { createFileRoute, redirect } from "@tanstack/react-router";

// Earlier address of this page; kept so saved links still work.
export const Route = createFileRoute("/_authenticated/funding")({ beforeLoad: () => { throw redirect({ to: "/transfers", replace: true }); } });
