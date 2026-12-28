/* TO Web Push service worker
 * Handles background notifications when the app is not visible.
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    // Avoid duplicate system notifications while TO is already visible.
    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });
    if (windows.some((client) => client.visibilityState === 'visible')) return;

    let payload = {};
    try {
      payload = event.data ? event.data.json() : {};
    } catch (_) {
      try {
        payload = { body: event.data ? event.data.text() : '' };
      } catch (_) {}
    }

    const title = String(payload.title || 'TO — новое сообщение').slice(0, 100);
    const body = String(payload.body || 'У вас новое сообщение').slice(0, 180);
    const chat = typeof payload.chat === 'string' ? payload.chat : '';

    await self.registration.showNotification(title, {
      body,
      tag: chat ? 'to-chat-' + chat : 'to-message',
      renotify: true,
      data: { chat, url: './' }
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    for (const client of windows) {
      if ('focus' in client) {
        await client.focus();
        // The app can optionally handle this message to navigate to the chat.
        try {
          client.postMessage({
            type: 'TO_NOTIFICATION_CLICK',
            chat: event.notification.data && event.notification.data.chat
          });
        } catch (_) {}
        return;
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(new URL('./', self.registration.scope).href);
    }
  })());
});
