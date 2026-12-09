import { createFileRoute } from "@tanstack/react-router";

import { datasetRouteOptions, loadDatasetRoute, redirectDatasetVersion } from "#pages/DatasetRoute.tsx";

export const Route = createFileRoute("/entities")({
  ...datasetRouteOptions("entities"),
  beforeLoad: ({ search }) => redirectDatasetVersion("entities", search),
  loaderDeps: ({ search }) => ({ v: search.v }),
  loader: ({ deps }) => loadDatasetRoute("entities", deps.v),
});
