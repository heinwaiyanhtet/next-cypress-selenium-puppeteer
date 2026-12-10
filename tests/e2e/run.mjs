import { spawn } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";

const reports = [];
for (const tool of ["puppeteer", "selenium"]) {
  console.log(`\nRunning ${tool} checkout scenario...`);
  const reportPath = `artifacts/${tool}/result.json`;
  await rm(reportPath, { force: true });
  const code = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [`tests/e2e/${tool}.mjs`], {
      stdio: "inherit",
      env: process.env,
    });
    child.on("error", reject);
    child.on("exit", (code) => resolve(code ?? 1));
  });
  if (code !== 0) process.exitCode = 1;
  try {
    reports.push(JSON.parse(await readFile(reportPath, "utf8")));
  } catch {
    reports.push({
      tool,
      status: "failed",
      error: "Runner exited without a report.",
    });
  }
}
await mkdir("artifacts", { recursive: true });
await writeFile(
  "artifacts/comparison.json",
  JSON.stringify({ generatedAt: new Date().toISOString(), reports }, null, 2) +
    "\n",
);
console.table(
  reports.map(({ tool, status, elapsedMs }) => ({ tool, status, elapsedMs })),
);
