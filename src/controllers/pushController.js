import { supabase } from '../config/supabase.js';
import { ContentError } from './contentController.js';
import { isExpoPushToken } from '../utils/push.js';

export const pushController = {
  // POST /api/content/push-token  { token, platform }   (admin only)
  async register(req, res, next) {
    try {
      const { token, platform } = req.body;
      if (!isExpoPushToken(token)) throw new ContentError('Invalid push token', 400);

      const { error } = await supabase
        .from('push_tokens')
        .upsert(
          { token, platform: ['ios', 'android'].includes(platform) ? platform : null, last_seen_at: new Date().toISOString() },
          { onConflict: 'token' }
        );
      if (error) throw error;

      res.status(200).json({ success: true, message: 'Push token saved' });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/content/push-token  { token }            (admin only)
  async unregister(req, res, next) {
    try {
      const { token } = req.body || {};
      if (!isExpoPushToken(token)) throw new ContentError('Invalid push token', 400);

      const { error } = await supabase.from('push_tokens').delete().eq('token', token);
      if (error) throw error;

      res.status(200).json({ success: true, message: 'Push token removed' });
    } catch (error) {
      next(error);
    }
  },
};