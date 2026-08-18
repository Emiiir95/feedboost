import type Stripe from 'stripe';

// ============================================================================
// Charge Interfaces
// ============================================================================

export interface StripeChargeServiceInterface {
  getAll(limit: number): Promise<Stripe.Charge[]>;
  retrieve(chargeId: string): Promise<Stripe.Response<Stripe.Charge>>;
}

/**
 * Stripe Charge Service
 * Handles charge retrieval operations
 */
export class StripeChargeService implements StripeChargeServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Get all charges with pagination
   */
  async getAll(limit: number): Promise<Stripe.Charge[]> {
    const charges: Stripe.Charge[] = [];
    let startingAfter: string | undefined = undefined;
    let response: Stripe.Response<Stripe.ApiList<Stripe.Charge>>;

    const params = {
      limit: limit > 100 ? 100 : limit,
    };

    do {
      response = await this.stripe.charges.list({ ...params, starting_after: startingAfter });
      charges.push(...response.data);

      if (response.has_more && charges.length < limit) {
        startingAfter = response.data[response.data.length - 1].id;
      } else {
        startingAfter = undefined;
      }
    } while (startingAfter);

    return charges;
  }

  /**
   * Retrieve a specific charge by ID
   */
  async retrieve(chargeId: string): Promise<Stripe.Response<Stripe.Charge>> {
    return this.stripe.charges.retrieve(chargeId);
  }
}
