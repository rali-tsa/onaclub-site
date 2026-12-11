// Линкове към други сайтове (билети, Instagram, Google Maps, партньори…) се отварят в нов таб.
// Работи и за линкове, добавени от CMS-а, без нищо да се отбелязва ръчно.
function markExternal(root: ParentNode = document) {
  root.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    if (!/^https?:$/.test(a.protocol) || a.host === location.host || a.hasAttribute('target')) return;
    a.target = '_blank';
    const rel = new Set(a.rel.split(/\s+/).filter(Boolean));
    rel.add('noopener');
    a.rel = [...rel].join(' ');
  });
}
markExternal();
