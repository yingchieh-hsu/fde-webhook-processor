// src/utils/idempotency.ts

// 用記憶體中的 Set 儲存已經處理過的 eventId
const processedEvents = new Set<string>();

/**
 * 檢查該 eventId 是否已經處理過
 */
export function isDuplicateEvent(eventId: string): boolean {
  return processedEvents.has(eventId);
}

/**
 * 將已成功處理的 eventId 記錄起來
 */
export function markEventAsProcessed(eventId: string): void {
  processedEvents.add(eventId);
}