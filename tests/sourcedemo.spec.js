const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CheckoutPage } = require('../pages/CheckoutPage');

//login tests

test.describe('Login', () => {

    let loginPage;

    test.beforeEach(async ({page}) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
    });

    test('valid login redirects to inventory', async ({page}) => {
        await loginPage.login('standard_user', 'secret_sauce');
        await expect(page).toHaveURL(/inventory.html/);
    });

    test('invalid username shows error', async ({page}) => {
        await loginPage.login('standard-user', 'secret_sauce');
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username and password do not match any user in this service');
    });

    test('invalid password shows error', async ({page}) => {
        await loginPage.login('standard_user', 'secret-sauce');
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username and password do not match any user in this service');
    });

    test('user locked out', async ({page}) => {
        await loginPage.login('locked_out_user', 'secret_sauce');
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    });

    test('empty username', async ({page}) => {
        await loginPage.login('', 'secret_sauce');
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username is required');
    });

    test('empty password', async ({page}) => {
        await loginPage.login('standard_user', '');
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Password is required');
    });

    test('username and password is blank', async ({page}) => {
        await loginPage.login('','');
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username is required');
    });
    
});

// cart tests

test.describe('Cart', () => {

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
});

//checkout tests

test.describe('Checkout', () => {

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
});

//broken user test

test.describe('Broken user - problem_user', () => {
    
    test.beforeEach(async ({ page }) => {
        await page.goto('https://www.saucedemo.com');
        await page.fill('[data-test="username"]', 'problem_user'); //login usernames to try: standard_user problem_user
        await page.fill('[data-test="password"]', 'secret_sauce');
        await page.click('[data-test="login-button"]');
    });

    test('sorting by price low to high actually sorts', async ({ page }) => {
        test.fail();
        await page.selectOption('[data-test="product-sort-container"]', 'lohi');

        const priceElements = await page.locator('[data-test="inventory-item-price"]').allTextContents();
        const prices = priceElements.map(p => parseFloat(p.replace('$', '')));
        const sortedPrices = [...prices].sort((a, b) => a - b);
        
        expect(prices).toEqual(sortedPrices);
    });

    test('sorting by price high to low actually sorts', async ({ page }) => {
        test.fail();
        await page.selectOption('[data-test="product-sort-container"]', 'hilo');

        const priceElements = await page.locator('[data-test="inventory-item-price"]').allTextContents();
        const prices = priceElements.map(p => parseFloat(p.replace('$', '')));
        const sortedPrices = [...prices].sort((a, b) => b - a);

        expect(prices).toEqual(sortedPrices);
    });

    test('sorting by name a to z actually sorts', async ({ page }) => {
        //test.fail();
        await page.selectOption('[data-test="product-sort-container"]', 'az');

        const names = await page.locator('[data-test="inventory-item-name"]').allTextContents();
        const sortedNames = [...names].sort((a, b) => a.localeCompare(b));
        
        expect(names).toEqual(sortedNames);
    });


    test('sorting by name z to a actually sorts', async ({ page }) => {
        test.fail();
        await page.selectOption('[data-test="product-sort-container"]', 'za');

        const names = await page.locator('[data-test="inventory-item-name"]').allTextContents();
        const sortedNames = [...names].sort((a, b) => b.localeCompare(a));
  
        expect(names).toEqual(sortedNames);
    });
});