import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { AYI_CALCULATORS } from "@/lib/ayi/catalog";
import { AYO_TOOL_ICONS, PRO_BADGE_ICON_SRC } from "@/lib/tool-icons";

function assertProductionPng(publicPath: string) {
  const filePath = join(process.cwd(), "public", publicPath.replace(/^\//, ""));
  assert.equal(existsSync(filePath), true, `${publicPath} must exist`);

  const header = readFileSync(filePath).subarray(0, 26);
  assert.deepEqual([...header.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(header.readUInt32BE(16), 512, `${publicPath} must be 512px wide`);
  assert.equal(header.readUInt32BE(20), 512, `${publicPath} must be 512px tall`);
  assert.equal(header[25], 6, `${publicPath} must use RGBA color data`);
}

test("every Ayi route maps to its own production icon", () => {
  const iconPaths = AYI_CALCULATORS.map(({ slug, iconSrc }) => {
    assert.equal(iconSrc, `/images/icons/${slug}.png`);
    assertProductionPng(iconSrc);
    return iconSrc;
  });

  assert.equal(new Set(iconPaths).size, AYI_CALCULATORS.length);
});

test("Ayo guided-tool and Pro badge assets are present and production-sized", () => {
  for (const iconPath of [...Object.values(AYO_TOOL_ICONS), PRO_BADGE_ICON_SRC]) {
    assertProductionPng(iconPath);
  }
});
