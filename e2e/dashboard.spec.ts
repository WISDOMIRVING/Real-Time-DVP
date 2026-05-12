import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('renders the dashboard with all major sections', async ({ page }) => {
    await expect(page.locator('text=PulseOps')).toBeVisible()
    await expect(page.locator('text=System Performance')).toBeVisible()
    await expect(page.locator('text=Infrastructure Health')).toBeVisible()
    await expect(page.locator('text=Live Activity')).toBeVisible()
  })

  test('shows metric cards', async ({ page }) => {
    await expect(page.locator('text=CPU Usage')).toBeVisible()
    await expect(page.locator('text=Memory Load')).toBeVisible()
    await expect(page.locator('text=Avg Latency')).toBeVisible()
    await expect(page.locator('text=Network Thruput')).toBeVisible()
  })

  test('charts render after data loads', async ({ page }) => {
    await page.waitForTimeout(2000)
    const chartContainers = page.locator('.w-full.overflow-hidden')
    const count = await chartContainers.count()
    expect(count).toBeGreaterThanOrEqual(4)
  })

  test('time range buttons switch active state', async ({ page }) => {
    const btn = page.locator('button:has-text("1h")')
    await btn.click()
    await expect(btn).toHaveClass(/bg-white/)
  })

  test('chart type switcher changes view', async ({ page }) => {
    const barBtn = page.locator('button:has-text("bar")')
    await barBtn.click()
    await expect(barBtn).toHaveClass(/bg-white/)
  })

  test('theme toggle switches dark/light mode', async ({ page }) => {
    const html = page.locator('html')
    const initial = await html.getAttribute('class')
    await page.locator('#theme-toggle').click()
    const toggled = await html.getAttribute('class')
    expect(toggled).not.toBe(initial)
  })

  test('connection status indicator is visible', async ({ page }) => {
    await expect(page.locator('text=Connected').first()).toBeVisible({ timeout: 3000 })
  })

  test('command palette opens with Ctrl+K', async ({ page }) => {
    await page.keyboard.press('Control+k')
    await expect(page.locator('text=Quick Actions')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('text=Quick Actions')).not.toBeVisible()
  })

  test('command palette search filters commands', async ({ page }) => {
    await page.keyboard.press('Control+k')
    await page.locator('input[placeholder="Type a command or search..."]').fill('theme')
    await expect(page.locator('text=Toggle Dark/Light Mode')).toBeVisible()
    await expect(page.locator('text=Range: 1 Minute')).not.toBeVisible()
  })

  test('pause button toggles stream', async ({ page }) => {
    const pauseBtn = page.locator('button:has-text("Live")')
    await pauseBtn.click()
    await expect(page.locator('text=Paused')).toBeVisible()
  })

  test('activity feed filters by severity', async ({ page }) => {
    await page.waitForTimeout(3000)
    const warningBtn = page.locator('button:has-text("warning"):not(:has-text("all"))').first()
    if (await warningBtn.isVisible()) {
      await warningBtn.click()
      await expect(warningBtn).toHaveClass(/bg-primary-500/)
    }
  })
})
