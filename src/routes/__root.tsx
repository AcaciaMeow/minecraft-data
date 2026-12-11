import { useHotkey } from "@ark-ui/react/hotkeys";
import {
  createRootRoute,
  Link,
  Outlet,
  useNavigate,
  useRouter,
  useRouterState,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { SettingsDialog } from "#components/SettingsDialog.tsx";
import { DATASET_NAMES, DATASET_ROUTES, datasetForPath } from "#data/fields.ts";
import { ManifestProvider, useManifest } from "#hooks/useManifest.tsx";
import { SettingsProvider } from "#hooks/useSettings.tsx";
import { useI18n } from "#i18n/index.tsx";
import { resolveVersion } from "#lib/manifest.ts";

export const Route = createRootRoute({
  validateSearch: (search: Record<string, unknown>) => ({
    v: typeof search.v === "string" ? search.v : undefined,
  }),
  component: RootLayout,
  errorComponent: RootError,
  notFoundComponent: NotFound,
});

function RootLayout() {
  return (
    <ManifestProvider>
      <SettingsProvider>
        <RootChrome />
      </SettingsProvider>
    </ManifestProvider>
  );
}

function RootChrome() {
  const { t } = useI18n();
  const { manifest, error, retry } = useManifest();
  const { v } = Route.useSearch();
  const pathname = useRouterState({ select: state => state.location.pathname });
  const navigate = useNavigate();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  // Adjust during render so a navigation closes the menu without a second commit.
  const [menuPath, setMenuPath] = useState(pathname);
  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }
  const activeVersion = resolveVersion(manifest, v);
  const dataset = datasetForPath(pathname);

  useHotkey({
    hotkey: "Escape",
    enabled: menuOpen,
    action: () => setMenuOpen(false),
    options: { enableOnFormTags: true, stopPropagation: true },
  });

  function changeVersion(next: string): void {
    navigate({
      to: DATASET_ROUTES[dataset],
      search: previous => ({ v: next, q: previous.q, prop: previous.prop, filter: previous.filter }),
      replace: true,
    });
  }

  return (
    <>
      <title>{t("app.documentTitle", { page: t(`dataset.${dataset}.title`), brand: t("app.brand") })}</title>
      <div className="app">
        <header className="app-header">
          <Link
            className="brand"
            to="/blocks"
            search={{ v, q: undefined, prop: undefined, filter: undefined }}
            preload="intent"
          >
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="brand-name">{t("app.brand")}</span>
          </Link>

          <nav className="nav" aria-label={t("nav.datasets")}>
            {DATASET_NAMES.map(name => (
              <Link
                key={name}
                to={DATASET_ROUTES[name]}
                className="nav-link"
                activeProps={{ className: "nav-link is-active" }}
                search={{ v, q: undefined, prop: undefined, filter: undefined }}
                preload="intent"
              >
                {t(`dataset.${name}.title`)}
              </Link>
            ))}
            <span className="nav-separator" aria-hidden="true" />
            <a
              className="nav-link"
              href="https://github.com/CommandLeo/minecraft-data"
              target="_blank"
              rel="noreferrer"
            >
              <GitHubMark />
              {t("nav.github")}
            </a>
          </nav>

          <div className="header-meta">
            {manifest && manifest.versions.length <= 1 ? (
              <span className="version-badge">
                <span className="version-dot" aria-hidden />
                {activeVersion}
              </span>
            ) : (
              <label className="version-picker">
                <select
                  aria-label={t("version.label")}
                  value={activeVersion ?? ""}
                  disabled={!manifest}
                  onChange={event => changeVersion(event.target.value)}
                >
                  {manifest ? (
                    manifest.versions.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.id}
                      </option>
                    ))
                  ) : (
                    <option value="">{t("version.loading")}</option>
                  )}
                </select>
              </label>
            )}
            <SettingsDialog />
            <button
              type="button"
              className="icon-btn nav-toggle"
              aria-label={menuOpen ? t("menu.close") : t("menu.open")}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen(open => !open)}
            >
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </header>

        {menuOpen ? (
          <nav id="mobile-nav" className="mobile-nav" aria-label={t("nav.datasets")}>
            {DATASET_NAMES.map(name => (
              <Link
                key={name}
                to={DATASET_ROUTES[name]}
                className="mobile-nav-link"
                activeProps={{ className: "mobile-nav-link is-active" }}
                search={{ v, q: undefined, prop: undefined, filter: undefined }}
                preload="intent"
                onClick={() => setMenuOpen(false)}
              >
                {t(`dataset.${name}.title`)}
              </Link>
            ))}
            <a
              className="mobile-nav-link"
              href="https://github.com/CommandLeo/minecraft-data"
              target="_blank"
              rel="noreferrer"
            >
              {t("nav.github")}
            </a>
          </nav>
        ) : null}

        <main className="app-main">
          {error ? (
            <section className="page page-state">
              <h1 className="page-title">{t("error.dataUnavailable")}</h1>
              <p className="page-subtitle">{error}</p>
              <button
                type="button"
                className="button"
                onClick={() => {
                  retry();
                  void router.invalidate();
                }}
              >
                {t("common.retry")}
              </button>
            </section>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </>
  );
}

function GitHubMark() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function RootError({ error }: ErrorComponentProps) {
  const { t } = useI18n();
  return (
    <section className="page page-state">
      <h1 className="page-title">{t("error.somethingWrong")}</h1>
      <p className="page-subtitle">{error instanceof Error ? error.message : t("error.pageFallback")}</p>
      <button type="button" className="button" onClick={() => window.location.assign("/blocks")}>
        {t("error.clearReload")}
      </button>
    </section>
  );
}

function NotFound() {
  const { t, rich } = useI18n();
  return (
    <section className="page page-state">
      <h1 className="page-title">{t("notFound.title")}</h1>
      <p className="page-subtitle">
        {rich("notFound.body", {
          blocks: (
            <Link to="/blocks" search={{ v: undefined, q: undefined, prop: undefined, filter: undefined }}>
              {t("dataset.blocks.browse")}
            </Link>
          ),
          items: (
            <Link to="/items" search={{ v: undefined, q: undefined, prop: undefined, filter: undefined }}>
              {t("dataset.items.browse")}
            </Link>
          ),
          entities: (
            <Link to="/entities" search={{ v: undefined, q: undefined, prop: undefined, filter: undefined }}>
              {t("dataset.entities.browse")}
            </Link>
          ),
        })}
      </p>
    </section>
  );
}
