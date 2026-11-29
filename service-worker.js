const CACHE_NAME = 'shixinjie-v1';
const PRE_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// 安装：缓存静态资源
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRE_CACHE)).then(() => self.skipWaiting()));
});

// 激活：清理旧缓存
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// 资源拦截
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(res => res || fetch(e.request)));
});

// 收到推送事件（推送通知）
self.addEventListener('push', e => {
  if (!e.data) return;
  const data = e.data.json();
  const opt = {
    body: data.body,
    icon: './favicon.svg',
    badge: './favicon.svg',
    data: { chatId: data.chatId }
  };
  e.waitUntil(self.registration.showNotification(data.title, opt));
});

// 点击通知，打开/切回页面
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({type:'window'}).then(list=>{
      for(let c of list){
        if(c.url.includes('index.html') && c.focus) return c.focus();
      }
      return clients.openWindow('./index.html');
    })
  )
});
