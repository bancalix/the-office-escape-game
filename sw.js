/* Service worker : rend l'application utilisable hors connexion.
   ⚠ Après CHAQUE modification mise en ligne (data.js, textes, images…),
   augmente ce numéro de version pour que les iPhone la récupèrent. */
var VERSION = "theoffice-v3";

var FICHIERS = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "data.js",
  "sha256.js",
  "manifest.webmanifest",
  "img/gelee.jpg",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Réseau d'abord (pour avoir la dernière version), cache si hors connexion. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(function (rep) {
      if (rep && rep.ok && new URL(e.request.url).origin === location.origin) {
        var copie = rep.clone();
        caches.open(VERSION).then(function (c) { c.put(e.request, copie); });
      }
      return rep;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) {
        return r || caches.match("index.html");
      });
    })
  );
});
