import { test, expect, chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { transformWithOxc } from "vite";

test("locks document and nested scrolling while the warning is open, then restores the page", async ({}, testInfo) => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 900, height: 700 },
      hasTouch: true,
    });
    await page.route("https://overlay.test/**", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<style>html{overflow-y:scroll}body{margin:0;height:4000px}#feed{position:fixed;left:0;top:0;width:200px;height:500px;overflow:auto}#posts{height:5000px}button{position:fixed;left:10px;top:10px}</style><div id="feed"><div id="posts">A long feed</div></div><button onclick="window.pageClicks++">Page action</button><input aria-label="Draft">`,
      }),
    );
    await page.goto("https://overlay.test/");
    const draft = page.getByRole("textbox", { name: "Draft" });
    await draft.fill("Unsaved page input");
    const video = page.locator("video");
    await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      const video = document.createElement("video");
      video.muted = true;
      video.srcObject = canvas.captureStream();
      document.body.append(video);
      canvas.getContext("2d").fillRect(0, 0, 10, 10);
      window.pageClicks = 0;
      document.documentElement.style.setProperty("overflow-y", "scroll", "important");
      const showModal = HTMLDialogElement.prototype.showModal;
      HTMLDialogElement.prototype.showModal = function () {
        window.warning = this;
        return showModal.call(this);
      };
      // Some pages reposition the document when focus leaves their content.
      document.addEventListener("focusin", (event) => {
        if (event.target !== window.warning?.getRootNode().host) return;
        window.scrollTo(0, 0);
        requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          document.querySelector("#feed").scrollTop = 0;
        });
      });
      const timerState = (mode) => ({
        settings: { blocking: true, sites: ["overlay.test"] },
        timer: {
          mode,
          paused: false,
          anchor: Date.now(),
          session: { focusMs: 0, targetMs: 600000 },
        },
      });
      Object.defineProperty(window, "chrome", {
        configurable: true,
        value: {
          storage: {
            local: { get: async () => ({ flow: timerState("break") }) },
            onChanged: {
              addListener(listener) {
                window.setTimerMode = (mode) =>
                  listener({ flow: { newValue: timerState(mode) } }, "local");
              },
              removeListener() {},
            },
          },
          runtime: { sendMessage: async () => ({}) },
        },
      });
    });
    const { code: source } = await transformWithOxc(
      await readFile(new URL("../../src/overlay.ts", import.meta.url), "utf8"),
      "overlay.ts",
      { target: "es2022" },
    );
    await page.addScriptTag({
      type: "module",
      content: `${source}\nawait installFocusOverlay(); window.overlayReady = true;`,
    });
    await page.waitForFunction(() => window.overlayReady);
    const positions = () =>
      page.evaluate(() => [window.scrollY, document.querySelector("#feed").scrollTop]);
    for (const [top, feedTop] of [
      [250, 100],
      [525, 225],
    ]) {
      await video.evaluate((element) => element.play());
      await page.evaluate(
        ([top, feedTop]) => {
          window.scrollTo(0, top);
          document.querySelector("#feed").scrollTop = feedTop;
          window.setTimerMode("focus");
        },
        [top, feedTop],
      );
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
      );
      expect(await positions()).toEqual([top, feedTop]);
      expect(await page.evaluate(() => window.warning.open)).toBe(true);
      expect(await video.evaluate((element) => element.paused)).toBe(true);
      await video.evaluate((element) => element.play().catch(() => {}));
      await expect.poll(() => video.evaluate((element) => element.paused)).toBe(true);
      await page.evaluate(() => window.setTimerMode("break"));
      expect(await video.evaluate((element) => element.paused)).toBe(true);
      await video.evaluate((element) => element.play());
      expect(await video.evaluate((element) => element.paused)).toBe(false);
      expect(await positions()).toEqual([top, feedTop]);
      await expect(draft).toHaveValue("Unsaved page input");
    }
    const original = await positions();
    await page.evaluate(() => window.setTimerMode("focus"));
    await page.mouse.move(50, 100);
    await page.mouse.wheel(0, 600);
    await page.keyboard.press("PageDown");
    await page.keyboard.press("Space");
    await page.keyboard.press("Escape");
    await page.mouse.click(20, 20);
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    expect(await positions()).toEqual(original);
    expect(await page.evaluate(() => window.pageClicks)).toBe(0);
    expect(await page.evaluate(() => window.warning.open)).toBe(true);
    expect(
      await page.evaluate(
        () => getComputedStyle(window.warning, "::backdrop").backgroundColor,
      ),
    ).toBe("rgb(255, 254, 250)");
    expect(
      await page.evaluate(() => window.warning.getBoundingClientRect().width),
    ).toBeLessThanOrEqual(300);
    await page.screenshot({ path: testInfo.outputPath("overlay-light.png") });
    await page.emulateMedia({ colorScheme: "dark" });
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(window.warning).backgroundColor))
      .toBe("rgb(69, 54, 87)");
    await page.screenshot({ path: testInfo.outputPath("overlay-dark.png") });
    // Check cancellation directly as well as native wheel behavior.
    expect(
      await page.evaluate(() =>
        window.dispatchEvent(
          new TouchEvent("touchmove", {
            cancelable: true,
            touches: [
              new Touch({
                identifier: 1,
                target: document.body,
                clientX: 20,
                clientY: 20,
              }),
            ],
          }),
        ),
      ),
    ).toBe(false);
    await page.setViewportSize({ width: 300, height: 240 });
    await page.mouse.move(150, 120);
    await page.mouse.wheel(0, 600);
    await expect
      .poll(() => page.evaluate(() => window.warning.scrollTop))
      .toBeGreaterThan(0);
    expect(await positions()).toEqual(original);
    const button = await page.evaluate(() => {
      const rect = window.warning.querySelector("button").getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    });
    await page.mouse.click(button.x, button.y);
    await expect.poll(() => page.evaluate(() => window.warning.open)).toBe(false);
    await expect(draft).toHaveValue("Unsaved page input");
    expect(await positions()).toEqual(original);
    expect(
      await page.evaluate(() => [
        document.documentElement.style.getPropertyValue("overflow-y"),
        document.documentElement.style.getPropertyPriority("overflow-y"),
        document.body.style.getPropertyValue("overflow-y"),
      ]),
    ).toEqual(["scroll", "important", ""]);
    await page.mouse.move(50, 100);
    await page.mouse.wheel(0, 300);
    await expect
      .poll(() => page.evaluate(() => document.querySelector("#feed").scrollTop))
      .toBeGreaterThan(original[1]);
  } finally {
    await browser.close();
  }
});
