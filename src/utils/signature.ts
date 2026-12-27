// src/utils/signature.ts

import crypto from 'node:crypto';

export function verifySignature(
  rawBody: string,
  signatureHeader: string | undefined,
  secret: string
): boolean {
  // 1. 基本防呆：如果缺少簽章 header 或密鑰，直接判定驗證失敗
  if (!signatureHeader || !secret) {
    return false;
  }

  // 2. 用同樣的密鑰與原始 rawBody 計算預期的 HMAC-SHA256 簽章（hex 格式）
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf-8')
    .digest('hex');

  // 3. 將兩組 hex 字串轉成 Buffer（timingSafeEqual 只接受 Buffer / TypedArray）
  const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');
  const receivedBuffer = Buffer.from(signatureHeader, 'utf-8');

  // 4. 關鍵防呆：如果兩個 Buffer 長度不同，直接丟進 timingSafeEqual 會 throw RangeError
  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }
  // 5. 使用固定時間比對，防止時序攻擊（Timing Attack）
  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}