import { cpSync, existsSync, mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// 仅复制交付所需的工程目录和文件；不遍历整个项目，避免混入私人配置、密钥和缓存。
const root = fileURLToPath(new URL("../", import.meta.url));
const sourceEntries = [
  "public", "src", "scripts", "tests", "docs",
  "index.html", "package.json", "package-lock.json", "tsconfig.json",
  "vite.config.ts", "postcss.config.js", "tailwind.config.js", "README.md", "LICENSE", ".gitignore",
];

/** 使用明确的白名单进行交付；所有文件必须存在，构建产物必须先生成。 */
for (const entry of [...sourceEntries, "dist/index.html"]) {
  if (!existsSync(join(root, entry))) throw new Error("Missing handover input: " + entry);
}

// 每次创建唯一目录，绝不覆盖或删除之前的交付版本。
const outputRoot = join(root, "handover");
mkdirSync(outputRoot, {recursive: true});
const output = mkdtempSync(join(outputRoot, "release-"));
const source = join(output, "source");
mkdirSync(source);
for (const entry of sourceEntries) {
  cpSync(join(root, entry), join(source, entry), {recursive: true, errorOnExist: true, force: false});
}
// 部署产物独立于源码；服务器只需上传 dist 内部的文件。
cpSync(join(root, "dist"), join(output, "dist"), {recursive: true, errorOnExist: true, force: false});
console.log("Handover directory:", output);
console.log("source: editable project; dist: static website");
