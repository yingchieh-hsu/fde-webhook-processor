// src/index.ts

import type { WebhookEvent } from './types/webhook.js';
import { sendAlert } from './services/alertClient.js';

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

function formatEventSummary(event: WebhookEvent): string {
  const base = `[${event.eventType}] ${event.eventId} from ${event.source} - ${event.payload.customerId} ($${event.payload.amount} ${event.payload.currency})`;

  if (event.payload.failureReason) {
    return `${base} | Reason: ${event.payload.failureReason}`;
  }

  return base;
}

async function main() {
  console.log(formatEventSummary(succeededEvent));

  const failedSummary = formatEventSummary(failedEvent);
  console.log(failedSummary);

  console.log('Sending alert for failed payment...');
  const isSent = await sendAlert(failedSummary);

  if (isSent) {
    console.log('Alert sent successfully!');
  } else {
    console.error('Failed to send alert.');
  }
}

main();