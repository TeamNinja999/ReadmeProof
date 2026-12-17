#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const check = require('./check');
const file = path.resolve(process.argv[2] || 'README.md');
const root = path.dirname(file);
const cache = new Map();
function lookup(target) {
  let dir = root;
  for (const part of target.split('/')) {
    if (!cache.has(dir)) cache.set(dir, fs.readdirSync(dir));
    const names = cache.get(dir);
    const match = names.includes(part) ? part : names.find(n => n.toLowerCase() === part.toLowerCase());
    if (!match) return null;
    dir = path.join(dir, match);
    if (fs.lstatSync(dir).isSymbolicLink()) return null;
  }
  return path.relative(root, dir).split(path.sep).join('/');
}
try {
  const result = check(fs.readFileSync(file, 'utf8'), lookup);
  const {links,images,skipped,issues} = result;
  console.log('ReadmeProof | '+links+' links, '+images+' images, '+skipped+' targets skipped, '+issues.length+' issues');
  for (const item of issues) console.log(path.basename(file)+':'+item.line, item.warning?'warning':'error', item.message);
  process.exitCode = issues.some(i => !i.warning) ? 1 : 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
