// lookup returns an exact match, a case correction, or null.
function check(markdown, lookup) {
  const issues = [], headings = new Set(), targets = [];
  let links = 0, images = 0, skipped = 0, fence;
  const report = (line, message, warning = false) => issues.push({line, message, warning});
  markdown.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    const marker = raw.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && raw.trim() === marker) fence = null;
      return;
    }
    if (marker) { fence = marker; return; }
    const text = raw.replace(/`([^`]*)`/g, (_, code) => code.replace(/[\[\]!<>]/g, ''));
    for (const tag of text.matchAll(/<(img|a)\s+([^>]+)>/gi)) {
      const image = tag[1].toLowerCase() === 'img';
      const attr = image ? /\bsrc\s*=\s*(["'])(.*?)\1/i : /\bhref\s*=\s*(["'])(.*?)\1/i;
      const url = tag[2].match(attr)?.[2];
      if (url === undefined) continue;
      if (image) images++; else links++;
      if (image && !/\balt\s*=/i.test(tag[2])) report(line, 'Missing image description', true);
      targets.push([line, url, image]);
    }
    const title = text.match(/^ {0,3}#{1,6}\s+(.+)/)?.[1];
    if (title) {
      const slug = title.replace(/<[^>]+>/g,'').trim().toLowerCase().replace(/\[([^\]]*)\]\([^)]*\)/g,'$1')
        .replace(/[^\p{L}\p{M}\p{N}_ -]/gu,'').replace(/ /g,'-');
      let id = slug, n = 1;
      while (headings.has(id)) id = slug + '-' + n++;
      headings.add(id);
    }
    const placeholder = text.match(/\bYOUR_(?:USERNAME|REPO|PROJECT|TOKEN|API_KEY)\b/i);
    if (placeholder) report(line, 'Replace ' + placeholder[0], true);
    for (const m of text.matchAll(/(!?)\[([^\]]*)\]\(\s*(<[^>]*>|(?:[^\s()]|\([^()]*\))*)(?:\s+"[^"]*")?\s*\)/g)) {
      const image = !!m[1];
      if (image) images++; else links++;
      if (image && !m[2].trim()) report(line, 'Missing image description', true);
      targets.push([line, m[3].replace(/^<|>$/g,''), image]);
    }
  });
  for (const [line, url, image] of targets) {
    if (!url || url === '#') { report(line, 'Empty ' + (image ? 'image path' : 'link')); continue; }
    if (/^(?:[a-z][\w+.-]*:|\/)/i.test(url)) { skipped++; continue; }
    try {
      if (url.startsWith('#')) {
        if (!headings.has(decodeURIComponent(url.slice(1)))) report(line, 'Unknown heading ' + url);
        continue;
      }
      const parts = [];
      for (const part of decodeURIComponent(url.split(/[?#]/)[0]).split('/')) {
        if (!part || part === '.') continue;
        if (part === '..' && parts.length && parts.at(-1) !== '..') parts.pop();
        else parts.push(part);
      }
      const path = parts.join('/');
      if (!path) continue;
      if (!lookup || parts[0] === '..' || /[\\:\0]/.test(path)) { skipped++; continue; }
      const actual = lookup(path);
      if (!actual) report(line, (image ? 'Missing image' : 'Missing file') + ' · ' + path);
      else if (actual !== path) report(line, 'Check case · use ' + actual);
    } catch (error) {
      if (!(error instanceof URIError)) throw error;
      report(line, 'Invalid URL encoding');
    }
  }
  return {links, images, skipped, issues: issues.sort((a,b) => a.line-b.line)};
}
if (typeof module !== 'undefined') module.exports = check;
