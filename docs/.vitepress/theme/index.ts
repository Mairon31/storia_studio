import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import LandingHome from "./components/LandingHome.vue";
import ShortsDemoCard from "./components/ShortsDemoCard.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("LandingHome", LandingHome);
    app.component("ShortsDemoCard", ShortsDemoCard);
  },
} satisfies Theme;
