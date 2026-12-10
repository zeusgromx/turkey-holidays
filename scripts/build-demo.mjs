import { copyFileSync } from "node:fs";
// GitHub Pages demosu gerçek kütüphaneyi çalıştırsın diye ESM derlemesini docs/ altına kopyalar.
copyFileSync("dist/index.js", "docs/tatil.js");
