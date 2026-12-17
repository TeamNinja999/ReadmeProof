const $ = selector => document.querySelector(selector);
const editor = $('textarea');
let lookup, mode, revision = 0;
function display(value, label, find) {
  revision++;
  editor.value = value;
  mode = label;
  lookup = find;
  render();
}
function render() {
  const {issues, links, images, skipped} = check(editor.value, lookup);
  $('#name').textContent = mode;
  const count = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  $('#summary').textContent = [count(issues.length,'issue'), count(links,'link'), count(images,'image')].join(' · ');
  $('#note').textContent = skipped + ' targets skipped. External URLs are never fetched. ' +
    (lookup ? 'File checks use the selected file list.' : 'Open a folder to verify local paths.');
  const results = $('#results');
  results.replaceChildren();
  if (!issues.length) results.textContent = editor.value.trim() ? 'No issues found in the checks run.' : 'Paste Markdown to begin.';
  for (const {line,message,warning} of issues) {
    const row = document.createElement('button');
    const badge = document.createElement('span');
    badge.textContent = 'Line ' + line;
    if (warning) row.className = 'warn';
    row.append(badge, message);
    row.onclick = () => {
      const lines = editor.value.split('\n');
      const start = lines.slice(0,line-1).reduce((n,l) => n+l.length+1,0);
      editor.focus();
      editor.setSelectionRange(start, start+lines[line-1].length);
      editor.scrollTop = Math.max(0,(line-3)*parseFloat(getComputedStyle(editor).lineHeight));
    };
    results.append(row);
  }
}
function example() {
  display('# Orbit UI\n\n[Get started](#setup)\n![Dashboard](demo.png)\n[License](license.md)\n[Website]()\n\n## Installation', 'README.md · Example',
    p => p.toLowerCase() === 'license.md' ? 'LICENSE.md' : null);
}
editor.oninput = () => { revision++; render(); };
$('#sample').onclick = example;
$('#clear').onclick = () => {display('', 'Markdown'); editor.focus();};
$('#folder').onclick = () => $('#files').click();
$('#files').onchange = async event => {
  const files = Array.from(event.target.files);
  event.target.value = '';
  const paths = new Set(), lower = new Map();
  let readme;
  for (const file of files) {
    const parts = file.webkitRelativePath.split('/').slice(1);
    if (parts.length === 1 && /^readme\.md$/i.test(parts[0])) readme = file;
    let path = '';
    for (const part of parts) {
      path += (path ? '/' : '') + part;
      paths.add(path);
      lower.set(path.toLowerCase(), path);
    }
  }
  if (!readme) return alert('Choose a folder with a README.md at its top level.');
  const ticket = ++revision;
  try {
    const value = await readme.text();
    if (ticket === revision) display(value, readme.name + ' · Folder', p => paths.has(p) ? p : lower.get(p.toLowerCase()));
  } catch { alert('Could not read README.md.'); }
};
example();
