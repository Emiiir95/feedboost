import type Stripe from 'stripe';

// ============================================================================
// Checkout Session Interfaces
// ============================================================================

export interface GetAllCheckoutSessionsOptionsInterface {
  limit: number;
  filterPaymentStatus?: 'paid' | 'unpaid' | 'no_payment_required';
  filterPriceIds?: string[];
}
export interface StripeCheckoutSessionServiceInterface {
  create(params: Stripe.Checkout.SessionCreateParams): Promise<Stripe.Checkout.Session>;
  getAll(options: GetAllCheckoutSessionsOptionsInterface): Promise<Stripe.Checkout.Session[]>;
  retrieveCheckoutSessionByPaymentIntentId(paymentIntentId: string): Promise<Stripe.Checkout.Session | null>;
}

/**
 * Stripe Checkout Session Service
 * Handles checkout session creation and retrieval
 */
export class StripeCheckoutSessionService implements StripeCheckoutSessionServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Create a Stripe Checkout Session
   */
  async create(params: Stripe.Checkout.SessionCreateParams): Promise<Stripe.Checkout.Session> {
    return await this.stripe.checkout.sessions.create(params);
  }

  /**
   * Get all checkout sessions with optional filtering
   */
  async getAll(options: GetAllCheckoutSessionsOptionsInterface): Promise<Stripe.Checkout.Session[]> {
    const { limit = Infinity, filterPaymentStatus, filterPriceIds } = options;

    const sessions: Stripe.Checkout.Session[] = [];
    let filteredSessions: Stripe.Checkout.Session[] = [];
    let startingAfter: string | undefined = undefined;
    let response: Stripe.Response<Stripe.ApiList<Stripe.Checkout.Session>>;

    const params = {
      limit: 100,
      expand: ['data.line_items'],
    };

    do {
      response = await this.stripe.checkout.sessions.list({
        ...params,
        starting_after: startingAfter,
      });

      filteredSessions = response.data;

      if (filterPaymentStatus) {
        filteredSessions = response.data.filter((session) => session.payment_status === filterPaymentStatus);
      }

      if (filterPriceIds) {
        filteredSessions = filteredSessions.filter((session) =>
          session.line_items?.data.some((item) => filterPriceIds.includes(item.price?.id || '')),
        );
      }

      sessions.push(...filteredSessions);

      if (response.has_more && sessions.length < limit) {
        startingAfter = response.data[response.data.length - 1].id;
      } else {
        startingAfter = undefined;
      }
    } while (startingAfter);

    return sessions.slice(0, limit);
  }

  async retrieveCheckoutSessionByPaymentIntentId(paymentIntentId: string): Promise<Stripe.Checkout.Session | null> {
    const sessions = await this.stripe.checkout.sessions.list({
      payment_intent: paymentIntentId,
      limit: 1,
    });

    return sessions.data[0] || null;
  }
}
