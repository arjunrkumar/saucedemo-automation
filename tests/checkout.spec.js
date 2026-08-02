const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CheckoutPage } = require('../pages/CheckoutPage');

let checkoutPage;
let inventoryPage;
let loginPage;

test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    checkoutPage= new CheckoutPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/inventory.html/);
    await inventoryPage.addBackpackToCart();
    await inventoryPage.goToCart();
});

test('complete checkout with valid info', async ({ page }) => {
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.locator('[data-test = "inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
    await checkoutPage.checkoutFill('A','K','1025');
    await expect(page).toHaveURL(/checkout-step-two.html/);
    await checkoutPage.finishCheckout();
    await expect(page).toHaveURL(/checkout-complete.html/);
    await expect(page.locator('[data-test = "complete-header"]')).toHaveText('Thank you for your order!');
});

test('missing first name shows error', async ({ page }) => {
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.locator('[data-test = "inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
    await checkoutPage.checkoutFill('','K','1025');
    await expect(page.locator('[data-test="error"]')).toHaveText('Error: First Name is required');
});

test('missing last name shows error', async ({ page }) => {
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.locator('[data-test = "inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
    await checkoutPage.checkoutFill('A','','1025');
    await expect(page.locator('[data-test="error"]')).toHaveText('Error: Last Name is required');
});

test('missing postal code shows error', async ({ page }) => {
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.locator('[data-test = "inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
    await checkoutPage.checkoutFill('A','K','');
    await expect(page.locator('[data-test="error"]')).toHaveText('Error: Postal Code is required');
});

test('order total equals item total plus tax', async ({ page }) => {
    await expect(page).toHaveURL(/cart.html/);
    await expect(page.locator('[data-test = "inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
    await checkoutPage.checkoutFill('A','K','1025');
    await expect(page).toHaveURL(/checkout-step-two.html/);
    const { subtotal, tax, total } = await checkoutPage.getOrderTotal();
    expect(total).toBeCloseTo(subtotal + tax, 2);
});