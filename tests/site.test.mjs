import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = file => readFileSync("dist/" + file, "utf8");

test("built pages retain the navigation, content and contact form", () => {
  const home = read("index.html");
  assert.match(home, /Great coffee with a conscience/);
  assert.match(home, /href="\/post\/jamaica-blue\/"/);
  assert.match(read("post/jamaica-blue/index.html"), /Jamaican Blue Mountain/);
  assert.match(read("products/index.html"), /Monthly subscriptions/);
  assert.match(read("values/index.html"), /Our values|Values/);
  assert.match(read("contact/index.html"), /How can I get…\?/);
  assert.match(read("contact/index.html"), /<textarea/);
  assert.match(read("tech/index.html"), /hugo-logo-wide.svg/);
});

test("fingerprinted assets and the CMS preview stylesheet are present", () => {
  const home = read("index.html");
  const [, style] = home.match(/href="\/(generated\/main\.[a-f0-9]+\.css)"/);
  const [, script] = home.match(/src="\/(generated\/main\.[a-f0-9]+\.js)"/);
  assert.ok(read(script).length > 0);
  assert.equal(read(style), read("admin/preview.css"));
  assert.match(read(style), /\.bg-primary/);
  assert.doesNotMatch(read(style), /@import|@custom-media/);
});

test("admin is wired to the CMS bundle and Git Gateway", () => {
  assert.match(read("admin/index.html"), /src="\/admin\/cms.js"/);
  assert.match(read("admin/config.yml"), /name: git-gateway/);
  assert.match(read("admin/cms.js"), /\/admin\/preview.css/);
});
