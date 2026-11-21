import { supabase } from '../config/supabase.js';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const TOKEN_RE = /^Expo(nent)?PushToken\[[^\]]+\]$/;

export const isExpoPushToken = (t) => typeof t === 'string' && TOKEN_RE.test(t);

const clip = (s = '', n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// Factory so it can be unit-tested with fakes. Nothing here ever throws:
// a failed push must never break the contact form.
export function createPushSender({ db, fetchImpl, accessToken, log = console }) {
  async function sendToAll(buildMessage) {
    try {
      const { data: rows, error } = await db.from('push_tokens').select('token');
      if (error) throw error;
      const tokens = (rows || []).map((r) => r.token).filter(isExpoPushToken);
      if (!tokens.length) return { sent: 0, removed: 0 };

      let sent = 0;
      const dead = [];
      for (let i = 0; i < tokens.length; i += 100) {
        const chunk = tokens.slice(i, i + 100);
        const res = await fetchImpl(EXPO_PUSH_URL, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify(chunk.map((to) => ({ to, sound: 'default', priority: 'high', channelId: 'messages', ...buildMessage }))),
        });
        const json = await res.json().catch(() => ({}));
        const tickets = Array.isArray(json.data) ? json.data : [];
        tickets.forEach((t, idx) => {
          if (t.status === 'ok') sent++;
          else if (t.details && t.details.error === 'DeviceNotRegistered') dead.push(chunk[idx]);
          else log.warn('Expo push error:', t.message || t.details);
        });
      }
      if (dead.length) await db.from('push_tokens').delete().in('token', dead);
      return { sent, removed: dead.length };
    } catch (err) {
      log.warn('Push send failed:', err && err.message);
      return { sent: 0, removed: 0, error: true };
    }
  }

  return {
    sendToAll,
    notifyNewMessage: (m) =>
      sendToAll({
        title: `New message from ${clip(m.name || 'someone', 40)}`,
        body: clip(m.subject ? `${m.subject} — ${m.message}` : m.message || '', 140),
        data: { type: 'message', messageId: String(m.id) },
      }),
  };
}

const sender = createPushSender({
  db: supabase,
  fetchImpl: (...a) => fetch(...a), // Node 18+ global fetch
  accessToken: process.env.EXPO_ACCESS_TOKEN,
});

export const notifyNewMessage = sender.notifyNewMessage;