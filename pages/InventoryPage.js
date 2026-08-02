class InventoryPage {
  constructor(page) {
    this.page = page;
    this.addBackpackButton = page.locator('[data-test="add-to-cart-sauce-labs-backpack"]');
    this.removeBackpackButton = page.locator('[data-test="remove-sauce-labs-backpack"]');
    this.addBikeLightButton = page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]');
    this.removeBikeLightButton = page.locator('[data-test="remove-sauce-labs-bike-light"]');
    this.cartBadge = page.locator('[data-test = "shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async addBackpackToCart() {
    await this.addBackpackButton.click();
  }

  async removeBackpackFromCart() {
    await this.removeBackpackButton.click();
  }

  async addBikeLightToCart() {
    await this.addBikeLightButton.click();
  }

  async removeBikeLightFromCart() {
    await this.removeBikeLightButton.click();
  }
}

module.exports = { InventoryPage };
