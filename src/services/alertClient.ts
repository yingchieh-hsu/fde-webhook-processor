export async function sendAlert(message: string): Promise<boolean> {
  const webhookUrl = process.env.ALERT_WEBHOOK_URL;
  console.log('[debug] webhookUrl =', webhookUrl);
  const timeoutMs = Number(process.env.REQUEST_TIMEOUT_MS) || 5000;
  

  if (!webhookUrl) {
    console.error('[alertClient] Missing ALERT_WEBHOOK_URL environment variable.');
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: message }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    console.log('[debug] HTTP status =', response.status);

    if (!response.ok) {
      console.error(
        `[alertClient] Failed to send alert. HTTP status: ${response.status}`
      );
      return false;
    }

    return true;
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    console.error(`[alertClient] Error sending alert: ${errorMessage}`);
    return false;
  }
}