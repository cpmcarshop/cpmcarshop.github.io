/* 架空車街 Service Worker: Web Push 通知の受信専用 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) { event.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (event) {
  var data = { title: '架空車街', body: '', url: 'https://cpmcarshop.github.io/', tag: '' };
  if (event.data) {
    try {
      var j = event.data.json();
      if (j) {
        data.title = j.title || data.title;
        data.body = j.body || '';
        data.url = j.url || data.url;
        data.tag = j.tag || '';
      }
    } catch (e) {
      try { data.body = event.data.text(); } catch (e2) {}
    }
  }
  var options = { body: data.body, data: { url: data.url } };
  if (data.tag) options.tag = data.tag;
  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || 'https://cpmcarshop.github.io/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.indexOf('https://cpmcarshop.github.io') === 0 && 'focus' in c) {
          if ('navigate' in c) { try { c.navigate(url); } catch (e) {} }
          return c.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
