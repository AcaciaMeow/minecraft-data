import { createFileRoute } from "@tanstack/react-router";

import { datasetRouteOptions, loadDatasetRoute, redirectDatasetVersion } from "#pages/DatasetRoute.tsx";

export const Route = createFileRoute("/items")({
  ...datasetRouteOptions("items"),
  beforeLoad: ({ search }) => redirectDatasetVersion("items", search),
  loaderDeps: ({ search }) => ({ v: search.v }),
  loader: ({ deps }) => loadDatasetRoute("items", deps.v),
});
