(() => {
 'use strict';
 if (window.parent !== window || document.querySelector('#portableDrawer') || typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return;
 const scope = '.issue-covers a, .collection-entries a, .drop-plate, .drops > a, #files .grid a, .az-related a';
 const getPath = a => {
  if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return null;
  const u = new URL(a.href, location.href);
  return u.origin === location.origin && /^\/portable\/[a-z0-9-]+\/$/.test(u.pathname) && !u.hash ? u.pathname : null;
 };
 const getTitle = a => {
  return (a.getAttribute('aria-label') || a.querySelector('.issue-cover-title, span')?.textContent || a.textContent || '').replace(/[↗→]+/g,'').trim() || 'Portable';
 };
 let d, frame, closeButton, status, title, page, lastFocus, closing = false;
 function setup() {
  d = document.createElement('dialog');
  d.className = 'editorial-drawer';
  d.id = 'editorialPortableDrawer';
  d.setAttribute('aria-labelledby','editorialDrawerTitle');
  d.innerHTML = '<header class="editorial-drawer-top"><button class="editorial-drawer-close" type="button" aria-label="Close sheet" autofocus><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 6 12 12M18 6 6 18"/></svg><span>Close</span></button><strong id="editorialDrawerTitle">Portable</strong><a class="editorial-drawer-page" href="/portablez/">Open page ↗</a></header><p role="status" hidden></p><iframe title="Portable product sheet" allow="clipboard-read; clipboard-write; web-share" hidden></iframe>';
  document.body.append(d);
  frame = d.querySelector('iframe');
  closeButton = d.querySelector('button');
  status = d.querySelector('p');
  title = d.querySelector('strong');
  page = d.querySelector('a');
  closeButton.addEventListener('click', requestClose);
  d.addEventListener('cancel', e => { e.preventDefault(); requestClose(); });
  d.addEventListener('click', e => { if (e.target === d) requestClose(); });
  frame.addEventListener('load', () => {
   if (!d.open) return;
   try {
    if (frame.contentDocument?.querySelector('article[data-portable-standard]')) {
     status.hidden = true; frame.hidden = false; return;
    }
    if (frame.contentWindow?.location.href === 'about:blank') return;
   } catch {}
   status.textContent = 'Could not load the sheet. Use Open page to try again.';
  });
 }
 function show(path, name, anchor, fromHistory = false) {
  if (!d) setup();
  closing = false;
  lastFocus = { anchor, y: window.scrollY, path };
  if (!fromHistory) history.pushState({ ...(history.state || {}), archivezEditorialDrawer: { path, name } }, '', location.href);
  title.textContent = name;
  page.href = path;
  frame.title = name + ' — product sheet';
  frame.hidden = true;
  status.hidden = false;
  status.textContent = 'Loading sheet…';
  if (!d.open) d.showModal();
  closeButton.focus({ preventScroll: true });
  frame.contentWindow.location.replace(new URL(path + '?drawer=1', location.origin).href);
 }
 function close() {
  if (!d?.open) return;
  d.close();
  frame.hidden = true;
  const previous = lastFocus;
  lastFocus = null;
  requestAnimationFrame(() => {
   if (!previous || d.open) return;
   const node = previous.anchor?.isConnected ? previous.anchor : [...document.querySelectorAll(scope)].find(a => getPath(a) === previous.path);
   node?.focus({ preventScroll: true });
   window.scrollTo(0, previous.y);
  });
 }
 function requestClose() {
  if (!d?.open || closing) return;
  closing = true;
  const marked = Boolean(history.state?.archivezEditorialDrawer);
  close();
  if (marked) history.back();
 }
 document.querySelectorAll(scope).forEach(a => { if (getPath(a)) a.setAttribute('aria-haspopup','dialog'); });
 document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(e.target instanceof Element)) return;
  const a = e.target.closest(scope), path = getPath(a);
  if (!path) return;
  e.preventDefault();
  show(path,getTitle(a),a);
 });
 window.addEventListener('message', e => {
  if (d?.open && e.origin === location.origin && e.source === frame.contentWindow && e.data?.type === 'archivez:close-drawer') requestClose();
 });
 window.addEventListener('popstate', e => {
  const x = e.state?.archivezEditorialDrawer;
  if (x && typeof x.path === 'string' && /^\/portable\/[a-z0-9-]+\/$/.test(x.path)) {
   const a = [...document.querySelectorAll(scope)].find(a => getPath(a) === x.path);
   show(x.path, typeof x.name === 'string' ? x.name : 'Portable', a, true);
  } else close();
 });
})();