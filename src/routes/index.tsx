import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/blocks", search: { v: search.v, q: undefined, prop: undefined, filter: undefined } });
  },
});
