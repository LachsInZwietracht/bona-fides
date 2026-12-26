import { expect, test } from "@playwright/test"
import { acceptCookiesUpfront } from "./helpers"

test.beforeEach(async ({ page }) => {
  await acceptCookiesUpfront(page)
  await page.goto("/firma-pruefen")
})

test("Firmenname wandert vom Einstieg ins Formular und in die Anfrage", async ({ page }) => {
  let body: Record<string, unknown> = {}
  await page.route("**/api/contact", (route) => {
    body = route.request().postDataJSON()
    return route.fulfill({ status: 200, json: {} })
  })
  await page.getByLabel("Um welche Firma geht es?").fill("Nordlicht Handel GmbH")
  await expect(page.getByLabel("Zu prüfende Firma")).toHaveValue("Nordlicht Handel GmbH")
  await page.getByLabel("Ihr Name").fill("Test Person")
  await page.getByLabel("Ihre E-Mail-Adresse").fill("test@example.com")
  await page.getByLabel(/Sie dürfen meine Angaben/).check()
  await page.getByRole("button", { name: "Anfrage senden" }).click()
  await expect(page.getByText("Ihre Anfrage ist angekommen.")).toBeVisible()
  expect(body.caseType).toBe("due-diligence")
  expect(body.message).toContain("Nordlicht Handel GmbH")
})

test("Bei gewünschter Vertraulichkeit wird der Firmenname nicht gesendet", async ({ page }) => {
  let body: Record<string, unknown> = {}
  await page.route("**/api/contact", (route) => {
    body = route.request().postDataJSON()
    return route.fulfill({ status: 200, json: {} })
  })
  await page.getByLabel("Zu prüfende Firma").fill("Geheim GmbH")
  await page.getByLabel("Ihr Name").fill("Test Person")
  await page.getByLabel("Ihre E-Mail-Adresse").fill("test@example.com")
  await page.getByLabel(/Vertraulichkeitsvereinbarung/).check()
  await page.getByLabel(/Sie dürfen meine Angaben/).check()
  await page.getByRole("button", { name: "Anfrage senden" }).click()
  await expect(page.getByText("Ihre Anfrage ist angekommen.")).toBeVisible()
  expect(body.nda).toBe(true)
  expect(String(body.message)).not.toContain("Geheim")
})

test("Scheitert der Versand, bleiben die Angaben stehen", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ status: 502, json: {} }))
  await page.getByLabel("Zu prüfende Firma").fill("Muster AG")
  await page.getByLabel("Ihr Name").fill("Test Person")
  await page.getByLabel("Ihre E-Mail-Adresse").fill("test@example.com")
  await page.getByLabel(/Sie dürfen meine Angaben/).check()
  await page.getByRole("button", { name: "Anfrage senden" }).click()
  await expect(page.getByText(/Die Anfrage kam nicht an/)).toBeVisible()
  await expect(page.getByLabel("Ihr Name")).toHaveValue("Test Person")
})

test("Die Seite steht in der Navigation", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("navigation", { name: "Hauptnavigation" }).getByRole("link", { name: "Firma prüfen" })).toHaveAttribute("href", "/firma-pruefen")
})
