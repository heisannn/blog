import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "blog",
    compatibilityDate: "2026-12-08",
    workersDev: false,
    domains: ["blog.heisannn.dev"],
  },
});
