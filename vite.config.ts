import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" — сайт работает по любому адресу, в том числе username.github.io/repo-name/
export default defineConfig({ base: "./", plugins: [react()] });
