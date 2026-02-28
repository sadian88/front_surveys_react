const BASE = 'https://api.fundejar.org';

export async function sendMessage(payload: {
  attendeeId: string;
  message: string;
}): Promise<{ reply: string }> {
  const res = await fetch(`${BASE}/ai/chat-query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('sendMessage failed');
  return res.json();
}
