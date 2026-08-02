const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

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