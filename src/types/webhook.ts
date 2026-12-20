// src/types/webhook.ts

// 1. Allowed event types (string literal union)
// Prevents typos like "payment.success" at compile time
export type WebhookEventType =
  | 'order.created'
  | 'payment.succeeded'
  | 'payment.failed';

  // 2. The nested customer/payment data inside the webhook
export interface CustomerPayload {
  customerId: string;
  email: string;
  amount: number;
  currency: string;
  failureReason?: string; // Optional: only sent when payment fails
}

// 3. The outer webhook envelope using a generic <T>
// Defaults to CustomerPayload if no specific type is passed
export interface WebhookEvent<T = CustomerPayload> {
  eventId: string;     // Unique ID used for idempotency in Week 2
  eventType: WebhookEventType;
  timestamp: string;   // ISO 8601 format, e.g. "2026-12-20T15:00:00Z"
  source: string;      // e.g. "stripe", "shopify", "internal-billing"
  payload: T;
}