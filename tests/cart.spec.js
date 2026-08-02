const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');


let inventoryPage;
let loginPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory.html/);
});

test('add one item shows badge count of 1', async ({ page }) => {
    await inventoryPage.addBackpackToCart();
    await expect(inventoryPage.cartBadge).toHaveText('1');
});

test('add two item shows badge count of 2', async ({ page }) => {
    await inventoryPage.addBackpackToCart();
    await inventoryPage.addBikeLightToCart();
    await expect(inventoryPage.cartBadge).toHaveText('2');
});

test('remove item decreases badge count', async ({ page }) => {
    await inventoryPage.addBackpackToCart();
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.removeBackpackFromCart();
    await expect(inventoryPage.cartBadge).not.toBeVisible();
});

test('cart page shows the item that was added', async ({ page }) => {
    await inventoryPage.addBackpackToCart();
    await inventoryPage.goToCart();
    await expect(page.locator('[data-test = "inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
});