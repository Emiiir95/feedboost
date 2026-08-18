import type Stripe from 'stripe';

// ============================================================================
// Product Interfaces
// ============================================================================

export interface StripeProductServiceInterface {
  getAll(productIds: string[]): Promise<Stripe.Product[]>;
  getPricesFromProductIds(productIds: string[]): Promise<Stripe.Price[]>;
}

/**
 * Stripe Product Service
 * Handles product and price operations
 */
export class StripeProductService implements StripeProductServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Get products by their IDs
   */
  async getAll(productIds: string[]): Promise<Stripe.Product[]> {
    const products = await this.stripe.products.list({
      ids: productIds,
    });
    return products.data;
  }

  /**
   * Get prices for given product IDs
   */
  async getPricesFromProductIds(productIds: string[]): Promise<Stripe.Price[]> {
    const prices = await Promise.all(
      productIds.map(async (productId) => {
        const priceList = await this.stripe.prices.list({ product: productId });
        return priceList;
      }),
    );

    const pricesData = prices.map((price) => price.data);
    return pricesData.flat();
  }
}
