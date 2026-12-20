// src/index.ts

// 1. Import the WebhookEvent type from ./types/webhook
// Using `import type` is good practice: it tells the compiler this is only for type checking and gets stripped out after compilation
import type { WebhookEvent } from './types/webhook';

// 2. Create the first mock event: payment succeeded (omitting the optional failureReason)
const succeededEvent: WebhookEvent = {
  eventId: 'evt_001',
  eventType: 'payment.succeeded',
  timestamp: '2026-12-20T09:00:00Z',
  source: 'stripe',
  payload: {
    customerId: 'cust_123',
    email: 'buyer@example.com',
    amount: 49.99,
    currency: 'USD',
  },
};

// 3. Create the second mock event: payment failed (including the optional failureReason)
const failedEvent: WebhookEvent = {
  eventId: 'evt_002',
  eventType: 'payment.failed',
  timestamp: '2026-12-20T09:05:00Z',
  source: 'stripe',
  payload: {
    customerId: 'cust_456',
    email: 'retry@example.com',
    amount: 99.0,
    currency: 'USD',
    failureReason: 'insufficient_funds',
  },
};

// 4. Implement the typed summary helper function
function formatEventSummary(event: WebhookEvent): string {
  const base = `[${event.eventType}] ${event.eventId} from ${event.source} - ${event.payload.customerId} ($${event.payload.amount} ${event.payload.currency})`;

  // Because failureReason is optional, check if it exists before appending it
  if (event.payload.failureReason) {
    return `${base} | Reason: ${event.payload.failureReason}`;
  }

  return base;
}

// 5. Log both event summaries
console.log(formatEventSummary(succeededEvent));
console.log(formatEventSummary(failedEvent));