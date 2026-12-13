import { cp, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

// Grant site access in a disposable build so headless Chromium needs no native prompt.
export async function prepareOverlayTestBuild(directory) {
  const extensionPath = join(directory, "extension");
  await cp(resolve("dist"), extensionPath, { recursive: true });
  const path = join(extensionPath, "manifest.json");
  const manifest = JSON.parse(await readFile(path, "utf8"));
  manifest.host_permissions = manifest.optional_host_permissions;
  delete manifest.optional_host_permissions;
  await writeFile(path, JSON.stringify(manifest));
  return extensionPath;
}
