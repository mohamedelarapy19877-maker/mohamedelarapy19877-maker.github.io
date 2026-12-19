// خدمة بسيطة علشان المتصفح يعتبر الموقع «تطبيق» ويسمح بتثبيته.
// مابتخزّنش حاجة: كل مرة بيجيب أحدث نسخة من السيرفر، فأي تحديث بيوصل على طول.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
