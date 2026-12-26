// src/server.ts

import http from 'node:http';
import type { WebhookEvent } from './types/webhook.js';
import { sendAlert } from './services/alertClient.js';

// 從環境變數讀取監聽 Port，預設 3000
const PORT = Number(process.env.PORT) || 3000;

// 小工具：統一回傳 JSON 回應與狀態碼
function sendJson(res: http.ServerResponse, statusCode: number, data: unknown): void {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// 建立 HTTP 伺服器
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

    // 串流接收：每收到一塊資料包裹就先存進陣列
    req.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });

    // 資料全部接收完畢，開始解析與處理
    req.on('end', async () => {
      const rawBody = Buffer.concat(chunks).toString('utf-8');

      let event: WebhookEvent;
      try {
        event = JSON.parse(rawBody) as WebhookEvent;
      } catch {
        // 對方送來的 JSON 格式損壞，回傳 400 且伺服器不崩潰
        console.error('[server] Invalid JSON payload received.');
        sendJson(res, 400, { error: 'Invalid JSON' });
        return;
      }

      console.log(`[server] Received event: ${event.eventType} (${event.eventId})`);

      // 如果是付款失敗事件，觸發 Day 3 的外部警報
      if (event.eventType === 'payment.failed') {
        const message = `[payment.failed] ${event.eventId} from ${event.source} - ${event.payload.customerId} ($${event.payload.amount} ${event.payload.currency})`;
        const isSent = await sendAlert(message);
        console.log(`[server] Alert sent result: ${isSent}`);
      }

      // 回傳 200 告知對方系統已收到
      sendJson(res, 200, { received: true });
    });

    return;
  }

  // 3. 其他未定義的路由或 HTTP Method 一律回傳 404
  sendJson(res, 404, { error: 'Not Found' });
});

// 啟動伺服器開始監聽
server.listen(PORT, () => {
  console.log(`[server] Webhook processor listening on http://localhost:${PORT}`);
});