import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, watch, writeFileSync } from "node:fs";
import { build, transform } from "esbuild";
import hugo from "hugo-bin";
import postcss from "postcss";
import imports from "postcss-import";
import preset from "postcss-preset-env";

const serve = process.argv.includes("--serve");
const preview = process.argv.includes("--preview");
const admin = "site/static/admin";
const assets = "site/assets/generated";

async function compile() {
  const from = "src/css/main.css";
  const { css } = await postcss([
    imports(),
    preset({ features: { "custom-media-queries": { preserve: false } } })
  ]).process(readFileSync(from, "utf8"), { from });
  const style = await transform(css, { loader: "css", minify: !serve });
  mkdirSync(assets, { recursive: true });
  writeFileSync(`${assets}/main.css`, style.code);
  writeFileSync(`${admin}/preview.css`, style.code);
  cpSync("src/fonts", "site/static/fonts", { recursive: true });

  const options = {
    bundle: true,
    minify: !serve,
    loader: { ".js": "jsx" },
    define: { "process.env.NODE_ENV": JSON.stringify(serve ? "development" : "production") }
  };
  await build({ ...options, entryPoints: ["src/index.js"], outfile: `${assets}/main.js` });
  await build({ ...options, entryPoints: ["src/js/cms.js"], outfile: `${admin}/cms.js` });
  cpSync("src/cms.html", `${admin}/index.html`);
}

if (!serve) rmSync("dist", { recursive: true, force: true });
await compile();

const args = ["--source", "site"];
if (preview) args.push("--buildDrafts", "--buildFuture");
if (serve) {
  args.unshift("server");
  let timer;
  watch("src", { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => compile().catch(console.error), 150);
  });
} else {
  args.push("--destination", "../dist");
  const { CONTEXT, URL, DEPLOY_PRIME_URL } = process.env;
  const base = CONTEXT === "production" ? URL : DEPLOY_PRIME_URL;
  if (CONTEXT && base) args.push("--baseURL", base);
}

if (serve) {
  const server = spawn(hugo, args, { stdio: "inherit" });
  server.on("exit", code => process.exit(code ?? 1));
} else {
  execFileSync(hugo, args, { stdio: "inherit" });
}
