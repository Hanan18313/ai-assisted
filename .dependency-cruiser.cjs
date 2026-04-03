/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    /* ─── Architecture: feature isolation ─── */
    {
      name: "no-cross-feature-imports-orders",
      severity: "error",
      comment:
        "Feature folders under apps/web/src/features must not import sibling features; use apps/web/src/shared/ or packages/* instead.",
      from: { path: "^apps/web/src/features/orders/" },
      to: { path: "^apps/web/src/features/(products|platform)/" },
    },
    {
      name: "no-cross-feature-imports-products",
      severity: "error",
      comment:
        "Feature folders under apps/web/src/features must not import sibling features; use apps/web/src/shared/ or packages/* instead.",
      from: { path: "^apps/web/src/features/products/" },
      to: { path: "^apps/web/src/features/(orders|platform)/" },
    },
    {
      name: "no-cross-feature-imports-platform",
      severity: "error",
      comment:
        "Feature folders under apps/web/src/features must not import sibling features; use apps/web/src/shared/ or packages/* instead.",
      from: { path: "^apps/web/src/features/platform/" },
      to: { path: "^apps/web/src/features/(orders|products)/" },
    },

    /* ─── Architecture: frontend must not touch DB layer ─── */
    {
      name: "no-db-from-frontend-web",
      severity: "error",
      comment: "Browser code must not depend on packages/db (Prisma / DB clients).",
      from: { path: "^apps/web/" },
      to: { path: "^packages/db/" },
    },
    {
      name: "no-db-from-frontend-ui",
      severity: "error",
      comment: "UI package must not depend on packages/db.",
      from: { path: "^packages/ui/" },
      to: { path: "^packages/db/" },
    },

    /* ─── Architecture: API must not depend on UI ─── */
    {
      name: "no-ui-from-api",
      severity: "error",
      comment: "Backend must not import the React UI package.",
      from: { path: "^apps/api/" },
      to: { path: "^packages/ui/" },
    },

    /* ─── Architecture: shared workspace leaf ─── */
    {
      name: "shared-is-leaf-packages",
      severity: "error",
      comment: "packages/shared must not depend on other workspace packages (only external npm).",
      from: { path: "^packages/shared/" },
      to: {
        path: "^packages/",
        pathNot: "^packages/shared/",
      },
    },
    {
      name: "shared-is-leaf-apps",
      severity: "error",
      comment: "packages/shared must not depend on apps/*.",
      from: { path: "^packages/shared/" },
      to: { path: "^apps/" },
    },

    /* ─── Architecture: Fastify layering ─── */
    {
      name: "no-controller-to-repository",
      severity: "error",
      comment:
        "Controllers must call services only; repositories are used from services (Controller → Service → Repository).",
      from: { path: "\\.controller\\.ts$" },
      to: { path: "\\.repository\\.ts$" },
    },

    /* ─── Tech constraints: forbidden npm packages (.ai/guardrails/tech-constraints.md) ─── */
    {
      name: "no-forbidden-dep-axios",
      severity: "error",
      comment: "Use the shared fetch-based api-client instead of axios.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]axios[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-moment",
      severity: "error",
      comment: "Use date-fns instead of moment.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]moment[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-mongoose",
      severity: "error",
      comment: "Use Prisma for PostgreSQL access.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]mongoose[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-express",
      severity: "error",
      comment: "Use Fastify as the HTTP framework.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]express[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-styled-components",
      severity: "error",
      comment: "Use Tailwind CSS instead of styled-components.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]styled-components[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-class-validator",
      severity: "error",
      comment: "Use zod instead of class-validator.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]class-validator[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-redux",
      severity: "error",
      comment: "New code must not use redux; legacy path apps/web/src/legacy is excluded in from.pathNot.",
      from: { pathNot: "apps/web/src/legacy" },
      to: { path: "[/\\\\]node_modules[/\\\\]redux[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-lodash",
      severity: "error",
      comment: "Do not depend on the full lodash package; use lodash-es with per-method imports.",
      from: {},
      to: {
        path: "[/\\\\]node_modules[/\\\\]lodash[/\\\\]",
        pathNot: "[/\\\\]node_modules[/\\\\]lodash-es[/\\\\]",
      },
    },
    {
      name: "no-forbidden-dep-react-spring",
      severity: "error",
      comment: "Use framer-motion instead of react-spring.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]react-spring[/\\\\]" },
    },
    {
      name: "no-forbidden-dep-react-transition-group",
      severity: "error",
      comment: "Use framer-motion instead of react-transition-group.",
      from: {},
      to: { path: "[/\\\\]node_modules[/\\\\]react-transition-group[/\\\\]" },
    },
  ],
  options: {
    doNotFollow: {
      path: "node_modules",
      dependencyTypes: ["npm", "npm-dev", "npm-optional", "npm-peer", "npm-bundled", "npm-no-pkg"],
    },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    exclude: {
      path: "(^|[/\\\\])node_modules[/\\\\]",
    },
  },
};
