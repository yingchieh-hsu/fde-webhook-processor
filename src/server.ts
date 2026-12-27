// src/server.ts

import http from 'node:http';
import type { WebhookEvent } from './types/webhook.js';
import { sendAlert } from './services/alertClient.js';
import { verifySignature } from './utils/signature.js';

const PORT = Number(process.env.PORT) || 3000;

function sendJson(res: http.ServerResponse, statusCode: number, data: unknown): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const { method, url } = req;

  // 1. 健康檢查路由：GET /health
  if (method === 'GET' && url === '/health') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  // 2. Webhook 接收路由：POST /webhook
  if (method === 'POST' && url === '/webhook') {
    const chunks: Buffer[] = [];

    req.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });

    req.on('end', async () => {
      const rawBody = Buffer.concat(chunks).toString('utf-8');

      // 3. 在 JSON.parse 之前先驗證 HMAC-SHA256 簽章
      const secret = process.env.WEBHOOK_SECRET ?? '';
      const signature = req.headers['x-webhook-signature'] as string | undefined;

      if (!verifySignature(rawBody, signature, secret)) {
        console.error('[server] Invalid webhook signature.');
        sendJson(res, 401, { error: 'Invalid signature' });
        return;
      }

      // 4. 簽章驗證通過後，才解析 JSON payload
      let event: WebhookEvent;
      try {
        event = JSON.parse(rawBody) as WebhookEvent;
      } catch {
        console.error('[server] Invalid JSON payload received.');
        sendJson(res, 400, { error: 'Invalid JSON' });
        return;
      }

      console.log(`[server] Received event: ${event.eventType} (${event.eventId})`);

      // 5. 付款失敗時觸發外部警報
      if (event.eventType === 'payment.failed') {
        const message = `[payment.failed] ${event.eventId} from ${event.source} - ${event.payload.customerId} ($${event.payload.amount} ${event.payload.currency})`;
        const isSent = await sendAlert(message);
        console.log(`[server] Alert sent result: ${isSent}`);
      }

      sendJson(res, 200, { received: true });
    });

    return;
  }

  // 6. 其他路由回傳 404
  sendJson(res, 404, { error: 'Not Found' });
});

server.listen(PORT, () => {
  console.log(`[server] Webhook processor listening on http://localhost:${PORT}`);
});