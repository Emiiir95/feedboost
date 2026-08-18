import type Stripe from 'stripe';

// ============================================================================
// Customer Interfaces
// ============================================================================

export interface StripeCustomerServiceInterface {
  findByEmail(email: string): Promise<Stripe.Customer | null>;
  get(customerId: string): Promise<Stripe.Customer>;
  create(params: Stripe.CustomerCreateParams): Promise<Stripe.Customer>;
  update(customerId: string, params: Stripe.CustomerUpdateParams): Promise<Stripe.Customer>;
}

/**
 * Stripe Customer Service
 * Handles all customer-related operations
 */
export class StripeCustomerService implements StripeCustomerServiceInterface {
  constructor(private readonly stripe: Stripe) {}

  /**
   * Find a Stripe customer by email
   * Returns the first matching customer or null if not found
   */
  async findByEmail(email: string): Promise<Stripe.Customer | null> {
    const existingCustomers = await this.stripe.customers.list({ email });
    return existingCustomers.data.length > 0 ? existingCustomers.data[0] : null;
  }

  /**
   * Retrieve a Stripe customer by ID
   */
  async get(customerId: string): Promise<Stripe.Customer> {
    const customer = await this.stripe.customers.retrieve(customerId);
    if (customer.deleted) {
      throw new Error('Customer deleted');
    }
    return customer;
  }

  /**
   * Create a new Stripe customer
   */
  async create(params: Stripe.CustomerCreateParams): Promise<Stripe.Customer> {
    return await this.stripe.customers.create(params);
  }

  /**
   * Update an existing Stripe customer
   */
  async update(customerId: string, params: Stripe.CustomerUpdateParams): Promise<Stripe.Customer> {
    return await this.stripe.customers.update(customerId, params);
  }
}
