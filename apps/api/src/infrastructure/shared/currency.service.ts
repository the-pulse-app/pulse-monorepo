import { Injectable } from '@nestjs/common';

/**
 * Currency utility service for handling monetary values as integers (cents)
 * to avoid floating-point precision issues.
 *
 * All monetary values are stored as integers representing cents.
 * For example: $10.50 = 1050 cents
 */
@Injectable()
export class CurrencyService {
  /**
   * Convert dollars (float) to cents (integer)
   * @param dollars - The amount in dollars (e.g., 10.50)
   * @returns The amount in cents (e.g., 1050)
   */
  static dollarsToCents(dollars: number): number {
    return Math.round(dollars * 100);
  }

  /**
   * Convert cents (integer) to dollars (float)
   * @param cents - The amount in cents (e.g., 1050)
   * @returns The amount in dollars (e.g., 10.50)
   */
  static centsToDollars(cents: number): number {
    return cents / 100;
  }

  /**
   * Format cents as a currency string
   * @param cents - The amount in cents
   * @param currency - Currency symbol (default: '$')
   * @returns Formatted currency string (e.g., '$10.50')
   */
  static formatCents(cents: number, currency: string = '$'): string {
    const dollars = this.centsToDollars(cents);
    return `${currency}${dollars.toFixed(2)}`;
  }

  /**
   * Parse a currency string to cents
   * @param currencyString - String like '$10.50' or '10.50'
   * @returns The amount in cents
   */
  static parseToCents(currencyString: string): number {
    const cleanString = currencyString.replace(/[^0-9.]/g, '');
    const dollars = parseFloat(cleanString);
    return this.dollarsToCents(dollars);
  }

  /**
   * Add two amounts in cents
   * @param cents1 - First amount in cents
   * @param cents2 - Second amount in cents
   * @returns Sum in cents
   */
  static addCents(cents1: number, cents2: number): number {
    return cents1 + cents2;
  }

  /**
   * Subtract two amounts in cents
   * @param cents1 - First amount in cents
   * @param cents2 - Second amount in cents
   * @returns Difference in cents
   */
  static subtractCents(cents1: number, cents2: number): number {
    return cents1 - cents2;
  }

  /**
   * Multiply an amount in cents by a quantity
   * @param cents - Amount in cents
   * @param quantity - Multiplier
   * @returns Product in cents
   */
  static multiplyCents(cents: number, quantity: number): number {
    return Math.round(cents * quantity);
  }

  /**
   * Validate that a cents value is valid (non-negative integer)
   * @param cents - Amount in cents to validate
   * @returns True if valid
   */
  static isValidCents(cents: number): boolean {
    return Number.isInteger(cents) && cents >= 0;
  }
}
