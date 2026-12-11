/**
 * discover-more — the "Entdecke Mehr" SEO link list (verbolia linking). The head is default
 * content before the block in the same section (styled in place); the block holds one cell
 * with the authored <ul> of links, laid out in columns on desktop.
 * Schema: stardust/eds-schema/de-herren-anzuege-grau.json (section discover-more).
 * Decode tier: template-slotted (the authored list moves into the list wrapper).
 *
 * Authoring rows:
 *   1. <ul> of links (one link per item)
 */
export default async function decorate(block) {
  const list = block.querySelector('ul');
  if (!list) return;
  const wrap = document.createElement('div');
  wrap.className = 'discover-more-list';
  wrap.append(list);
  block.replaceChildren(wrap);
}
