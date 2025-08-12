self.addEventListener('install', () => {
});

self.addEventListener('activate', () => {
});

self.addEventListener('push', (event) => {
  const data = event.data.json()
  if(data.hide)return
  const options = {
    body: data.content,
    icon: data.icon,
    data: {
      url: data.url
    }
  };
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data.url;
  const promiseChain = clients.openWindow(urlToOpen);
  event.waitUntil(promiseChain);
});