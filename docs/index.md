---
layout: home

title: cmdi
titleTemplate: A vendor-agnostic command palette for React

hero:
  name: cmdi
  text: A vendor-agnostic command palette for React
  tagline: Complete control over styling and behavior. No forced UI libraries.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/installation
    - theme: alt
      text: View on GitHub
      link: https://github.com/anomalyco/cmdi

features:
  - title: Vendor-Agnostic Core
    details: The state management is completely decoupled. Use Radix UI, Base UI, or build your own adapter.
  - title: Zero Built-In Styles
    details: You own the styling. Use CSS or any CSS-in-JS. We provide cmd-* attributes for easy targeting.
  - title: Lightning Fast
    details: Fuzzy search with intelligent scoring. Keyboard navigation with optional looping. Built for performance.
  - title: TypeScript First
    details: Full type safety out of the box. Autocomplete for everything.
  - title: Actions Made Easy
    details: Register actions with a simple hook. They automatically render and are searchable.
  - title: Accessible
    details: Built on accessible primitives. Full keyboard navigation and screen reader support.
---

<script setup>
import { onMounted } from 'vue'

onMounted(() => {
  // Add some interactivity to hero
  const hero = document.querySelector('.VPHero')
  if (hero) {
    hero.style.opacity = '1'
    hero.style.transform = 'translateY(0)'
  }
})
</script>

<style>
.VPHero {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeIn 0.6s ease-out forwards;
}

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
