import { preview } from "vite";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// 从脚本位置确定工程根目录，不依赖调用者当前所在目录。
const root = fileURLToPath(new URL("../", import.meta.url));
const port = 4173;

/** 启动独立 Node 测试进程，沿用当前终端输出，并传播非零退出状态。 */
function run(file, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(root, file)], {
      cwd: root, env: {...process.env, ...env}, stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(file + " failed: " + (signal ?? code)));
    });
  });
}

/** 关闭预览 HTTP 服务并释放端口，避免下一轮测试误连接上一轮服务。 */
function close(server) {
  return new Promise((resolve, reject) => {
    server.httpServer.close(error => error ? reject(error) : resolve());
    server.httpServer.closeAllConnections?.();
  });
}

// 不重新构建 dist：使用同一份相对路径产物，在三种实际 HTTP 挂载位置验证。
// 第三项兼容已有公开地址，仅是测试样例，不是网站运行所需路径。
for (const [label, base] of [
  ["root", "/"],
  ["nested", "/handover/demo/"],
  ["legacy-path", "/new-website/"],
]) {
  const url = "http://127.0.0.1:" + port + base;
  console.log("\nTesting static deployment:", url);
  const server = await preview({root, base, preview: {host: "127.0.0.1", port, strictPort: true}});
  try {
    const env = {
      SITE_TEST_URL: url,
      SITE_TEST_SCREENSHOT_DIR: join(root, "test-results", "screenshots", label),
    };
    await run("tests/language-browser.mjs", env);
    await run("tests/site-regression-browser.mjs", env);
  } finally {
    await close(server);
  }
}
