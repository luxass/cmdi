import { defineConfig } from "vitepress";

export default defineConfig({
  title: "cmdi",
  description: "A vendor-agnostic command palette for React",
  themeConfig: {
    logo: "/logo.svg",
    siteTitle: "cmdi",
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "API", link: "/api/command-provider" },
      { text: "Playground", link: "http://localhost:3000" },
    ],
    sidebar: [
      {
        text: "Guide",
        items: [
          { text: "Getting Started", link: "/guide/getting-started" },
          { text: "Installation", link: "/guide/installation" },
          { text: "Basic Usage", link: "/guide/basic-usage" },
          { text: "Styling", link: "/guide/styling" },
        ],
      },
      {
        text: "API",
        items: [
          { text: "CommandProvider", link: "/api/command-provider" },
          { text: "Command Input", link: "/api/command-input" },
          { text: "Command List", link: "/api/command-list" },
          { text: "Command Item", link: "/api/command-item" },
          { text: "Command Group", link: "/api/command-group" },
          { text: "Command Dialog", link: "/api/command-dialog" },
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
    socialLinks: [
      { icon: "github", link: "https://github.com/luxass/cmdi" },
    ],
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026 Lucas Nørgård",
    },
    search: {
      provider: "local",
    },
  },
});
