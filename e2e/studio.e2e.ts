import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

test("simulate, allocate, save, restore and export an exact project", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Ticker").fill("TEST");
  await page.getByLabel("Maximum supply").fill("1000000");
  await page.getByLabel("Initial supply").fill("250000");
  await page.getByRole("button", { name: "+ Add event", exact: true }).click();
  const event = page.getByRole("group", { name: "Event 1", exact: true });
  await event.getByLabel("Date").fill("2026-12-14");
  await event.getByLabel("Amount").fill("100");
  await expect(page.locator("tbody tr").first()).toContainText("250100.00");
  await page.getByLabel("Percentage", { exact: true }).first().fill("50");
  await expect(
    page.getByText("125000.00", { exact: false }).first(),
  ).toBeVisible();
  await page.getByLabel("Draft name").fill("My draft");
  await page.getByRole("button", { name: "Save / update" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.reload();
  await page
    .getByLabel("Saved on this browser")
    .selectOption({ label: "My draft" });
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Load draft" }).click();
  await expect(page.getByLabel("Ticker")).toHaveValue("TEST");
  await expect(
    page.getByLabel("Percentage", { exact: true }).first(),
  ).toHaveValue("50");
  await expect(
    page
      .getByRole("group", { name: "Event 1", exact: true })
      .getByLabel("Amount"),
  ).toHaveValue("100");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /^Studio project/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("zano-studio-project.json");
  const project = JSON.parse(await readFile(await download.path(), "utf8"));
  expect(project.asset.ticker).toBe("TEST");
  expect(project.events[0].amount).toBe("100");
  await page.getByLabel("Ticker").fill("!");
  await expect(
    page.getByRole("button", { name: /^Asset descriptor/ }),
  ).toBeDisabled();
});

test("import preserves uint64 precision and exports an exact descriptor", async ({
  page,
}) => {
  await page.goto("/");
  const project = {
    schemaVersion: 1,
    asset: {
      ticker: "BIG",
      fullName: "Big Asset",
      precision: "0",
      maxSupply: "18446744073709551615",
      initialSupply: "9007199254740993",
      metadata: "safe",
    },
    allocations: [{ id: "0", name: "Team", percentage: "50" }],
    events: [{ id: "0", date: "2026-01-01", kind: "mint", amount: "1" }],
  };
  await page.getByLabel("Import Studio project").setInputFiles({
    name: "project.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.getByLabel("Initial supply")).toHaveValue(
    "9007199254740993",
  );
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /^Asset descriptor/ }).click(),
  ]);
  const descriptor = await readFile(await download.path(), "utf8");
  expect(descriptor).toContain('"total_max_supply": 18446744073709551615');
  expect(descriptor).toContain('"current_supply": 9007199254740993');
  expect(descriptor).not.toContain("allocations");
  await page.getByLabel("Import Studio project").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByRole("status")).toContainText("Could not import");
  await expect(page.getByLabel("Ticker")).toHaveValue("BIG");
});

test("reports browser storage failure without crashing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Denied", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await expect(
    page.getByText("Saved drafts could not be read.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save / update" }),
  ).toBeDisabled();
});

test("identity and allocation limitations remain visible", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Ticker").fill("BLAZE");
  await expect(
    page.getByText("Exact ticker", { exact: false }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View in Radar" }).first(),
  ).toHaveAttribute("href", /\/asset\/[a-f0-9]{64}\/$/);
  await page.getByLabel("Percentage", { exact: true }).nth(0).fill("60");
  await page.getByLabel("Percentage", { exact: true }).nth(1).fill("41");
  await expect(
    page.getByText("Total allocation exceeds 100%", { exact: false }),
  ).toBeVisible();
  await page.getByLabel("Ticker").fill("A\u0410");
  await expect(
    page.getByText("Mixed Latin, Cyrillic or Greek scripts detected.", {
      exact: false,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

for (const theme of ["light", "dark"] as const) {
  test(`passes automated WCAG checks in ${theme} theme`, async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Theme").selectOption(theme);
    await page.getByLabel("Ticker").fill("A\u0410");
    await page.getByLabel("Percentage", { exact: true }).nth(0).fill("60");
    await page.getByLabel("Percentage", { exact: true }).nth(1).fill("41");
    await page
      .getByRole("button", { name: "+ Add event", exact: true })
      .click();
    const event = page.getByRole("group", { name: "Event 1", exact: true });
    await event.getByLabel("Date").fill("2026-12-14");
    await event.getByLabel("Amount").fill("999999999");
    await expect(
      page.getByText("This mint exceeds the maximum supply.", { exact: false }),
    ).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        nodes: violation.nodes.map((node) => node.target),
      })),
    ).toEqual([]);
  });
}
