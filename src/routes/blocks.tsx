import { createFileRoute } from "@tanstack/react-router";

import { datasetRouteOptions, loadDatasetRoute, redirectDatasetVersion } from "#pages/DatasetRoute.tsx";

export const Route = createFileRoute("/blocks")({
  ...datasetRouteOptions("blocks"),
  beforeLoad: ({ search }) => redirectDatasetVersion("blocks", search),
  loaderDeps: ({ search }) => ({ v: search.v }),
  loader: ({ deps }) => loadDatasetRoute("blocks", deps.v),
});
