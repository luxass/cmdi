import { defineConfig } from "vitepress";

export default defineConfig({
  title: "cmdi",
  description: "A vendor-agnostic command palette for React",
  themeConfig: {
    logo: "/logo.svg",
    siteTitle: "cmdi",
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "Migration", link: "/guide/migrating-from-cmdk-shadcn" },
      { text: "API", link: "/api/command-root" },
      { text: "Playground", link: "https://cmdi-playground.vercel.app" },
    ],
    sidebar: [
      {
        text: "Guide",
        items: [
          { text: "Installation", link: "/guide/installation" },
          { text: "Getting Started", link: "/guide/getting-started" },
          { text: "Basic Usage", link: "/guide/basic-usage" },
          { text: "Migration from cmdk + shadcn", link: "/guide/migrating-from-cmdk-shadcn" },
          { text: "Styling", link: "/guide/styling" },
        ],
      },
      {
        text: "API",
        items: [
          { text: "Command", link: "/api/command-root" },
          { text: "Dialog Composition", link: "/api/command-dialog" },
          { text: "Command Input", link: "/api/command-input" },
          { text: "Command List", link: "/api/command-list" },
          { text: "Command Item", link: "/api/command-item" },
          { text: "Command Group", link: "/api/command-group" },
          { text: "Command Empty", link: "/api/command-empty" },
          { text: "Command Separator", link: "/api/command-separator" },
          { text: "Command Loading", link: "/api/command-loading" },
          { text: "Command.Actions", link: "/api/command-actions" },
          { text: "useCommandActions", link: "/api/use-command-actions" },
        ],
      },
      {
        text: "Adapters",
        items: [
          { text: "Radix UI", link: "/adapters/radix" },
          { text: "Base UI", link: "/adapters/base-ui" },
        ],
      },
    ],
    socialLinks: [{ icon: "github", link: "https://github.com/luxass/cmdi" }],
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026 Lucas Nørgård",
    },
    search: {
      provider: "local",
    },
  },
});
