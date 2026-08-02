const { test, expect } = require('@playwright/test');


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