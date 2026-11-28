import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const paths = ['index.html','src/home.html','src/styles.css','src/sections.css','src/identity.css','public/arabic.css','public/social-footer.css', ...['web-developer','app-developer','ui-ux-designer','backend-engineer'].map(s=>'public/'+s+'/index.html')];
const attr = (tag,key) => tag.match(new RegExp('\\b'+key+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1];
function check(path,url) {
 if (!url || /^(?:data:|blob:|#)/i.test(url)) return;
 assert.doesNotMatch(url,/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i,path+': external resource '+url);
 if (url.startsWith('/')) {
   const clean = url.slice(1).split(/[?#]/)[0];
   assert.ok(existsSync(new URL(clean.startsWith('src/') ? clean : 'public/'+clean,root)),path+': missing asset '+url);
 }
}
for(const path of paths) test(path+': local declared resources',()=>{
 const content=readFileSync(new URL(path,root),'utf8');
 // Do not treat canonical, metadata, schema namespaces or ordinary navigation links as resource requests.
 for(const m of content.matchAll(/<(?:script|img|source|video|audio|iframe|embed)\b[^>]*>/gi)){
   check(path,attr(m[0],'src'));check(path,attr(m[0],'poster'));
 }
 for(const m of content.matchAll(/<link\b[^>]*>/gi)){
   if (/^(?:stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch|icon|apple-touch-icon)$/i.test(attr(m[0],'rel')||'')) check(path,attr(m[0],'href'));
 }
 for(const m of content.matchAll(/url\(\s*['"]?((?:https?:\/\/|\/\/|\/)[^'")\s]+)['"]?\s*\)/gi)) check(path,m[1]);
 assert.doesNotMatch(content,/@import\s+(?:url\(\s*)?['"]?(?:https?:)?\/\//i);
});
