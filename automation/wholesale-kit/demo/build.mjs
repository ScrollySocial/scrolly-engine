// Finishes the captured screens: removes what the demo doesn't need, adds demo.css and demo.js. node demo/build.mjs -> website/scrolly-site/demo-wholesale/*.html
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), out=path.join(here,'../../../website/scrolly-site/demo-wholesale'), R=f=>fs.readFileSync(path.join(here,f),'utf8');
const puppeteer=createRequire(import.meta.url)(path.join(here,'../../hyperframes-test/node_modules/puppeteer')); fs.mkdirSync(out,{recursive:true});
const css=R('demo.css'), js=R('demo.js'), formJs=R('../plugin/wholesale-order-page/assets/form.js'), formCss=R('../plugin/wholesale-order-page/assets/form.css');
const CUT={
 shop:'footer,.wp-block-navigation,.wp-block-woocommerce-customer-account,.wp-block-woocommerce-mini-cart,.skip-link,header .wp-block-group .wp-block-group>*:not(.wp-block-site-title)',
 orders:'#wpadminbar,#adminmenumain,#wpfooter,.tablenav.bottom,tfoot,.locked-indicator,#screen-meta,#screen-meta-links',
 order:'#wpadminbar,#adminmenumain,#wpfooter,#screen-meta,#screen-meta-links,#wpbody-content>.notice,.edit,.edit_address,.refund,.wc-order-refund-items,.wc-order-add-item,.wc-order-bulk-actions,.wc-order-edit-line-item,a.edit_address',
 settings:'#wpadminbar,#adminmenumain,#wpfooter,#screen-meta,#screen-meta-links',
 product:'#wpadminbar,#adminmenumain,#wpfooter,#screen-meta,#screen-meta-links,#postdivrich,#postexcerpt,#edit-slug-box,#submitdiv,.wp-editor-wrap'};
const b=await puppeteer.launch({headless:true}); let shots;
// The categories and their rules, read from the real settings screen.
const shop=await (async()=>{const p=await b.newPage();await p.goto(pathToFileURL(path.join(here,'raw/settings.html')).href);const names=JSON.parse(R('catalog/products.json')).categories.map(c=>c.name);const r=await p.evaluate(names=>{const cats={};document.querySelectorAll('[name^="wop[cats]"]').forEach(x=>{const m=x.name.match(/\[(\d+)\]\[(\w+)\]/),n=x.closest('tr').querySelector('th').textContent.trim().replace(/ \(\d+\)$/,'');if(names.includes(n))(cats[m[1]]=cats[m[1]]||{name:n})[m[2]]=x.value});return{cats,star:+Object.keys(cats).find(k=>cats[k].name==='Soap')}},names);await p.close();return r})();
for(const n of ['shop','orders','order','settings','product']){
 const p=await b.newPage(); await p.goto(pathToFileURL(path.join(here,'raw',n+'.html')).href);
 const r=await p.evaluate((n,cut,shots)=>{
  const q=s=>[...document.querySelectorAll(s)];
  if(n==='order'){q('body *').filter(x=>x.children.length===0&&/Cha-ching/.test(x.textContent)).forEach(x=>{let y=x;while(y.parentElement&&y.parentElement!==document.body)y=y.parentElement;if(y.id!=='wpwrap')y.remove();else{y=x;while(y&&getComputedStyle(y).position!=='fixed')y=y.parentElement;if(y)y.remove()}});document.body.classList.remove('modal-open');
   q('.postbox').forEach(x=>{if(!['wop-order','woocommerce-order-items','woocommerce-order-data'].includes(x.id))x.remove()})}
  if(n==='product')q('.postbox').forEach(x=>{if(!['woocommerce-product-data','postimagediv'].includes(x.id))x.remove()});
  q(cut).forEach(x=>x.remove()); if(n!=='shop')[...document.body.children].forEach(x=>{if(x.id!=='wpwrap')x.remove()});
  if(n==='product')q('#wpwrap [style*="display: none"],#wpwrap [style*="display:none"]').forEach(x=>x.remove());
  if(n==='settings')q('table.widefat.striped').forEach(x=>x.style.cssText+=';display:block;overflow-x:auto;width:fit-content;max-width:100%');
  if(n==='product'){const s=[...document.querySelectorAll('#woocommerce-product-data p')].find(x=>/Shops pay now/.test(x.textContent));const k=s.querySelector('strong');s.textContent=' ';s.prepend(k);const e=document.createElement('span');e.id='wsd-now';s.append(e);q('.woocommerce_options_panel').forEach(x=>{if(!x.contains(s))x.remove()});q('#postimagediv .inside p').forEach(x=>{if(!x.querySelector('img'))x.remove()})}
  const got={},file=s=>'img/'+s.toLowerCase().replace(/&/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.webp';if(n==='shop')q('.wop-product').forEach((li,i)=>{const m=li.querySelector('img');m.setAttribute('src',file(li.dataset.name));m.loading='lazy'});if(n==='product')q('#postimagediv img').forEach(m=>m.setAttribute('src',file('Crimson Cinnamon')));
  if(n==='settings')q('[name^="wop[cats]"]').forEach(x=>{const t=x.closest('tr');if(t&&!/\(\d+\)/.test(t.textContent)||/\(0\)/.test(t.textContent)||/Uncategorized/.test(t.textContent))t.remove()});
  const keep=/is-expanded|wop|dialog|notice|button|hover|focus/,hit=s=>keep.test(s)||s.split(/,(?![^(]*\))/).some(o=>{const t=o.replace(/::?(before|after|hover|focus-visible|focus-within|focus|active|visited|checked|disabled|placeholder|selection|marker|-webkit-[\w-]+|-moz-[\w-]+|file-selector-button)(\([^)]*\))?/g,'').trim()||'*';try{return !!document.querySelector(t)}catch(e){return false}});
  const fonts=new Set();q('body *').forEach(x=>{for(const s of [null,'::before','::after'])getComputedStyle(x,s).fontFamily.split(',').forEach(f=>fonts.add(f.trim().replace(/["']/g,'')))});
  const walk=rs=>{let o='';for(const r of rs){if(r instanceof CSSStyleRule){if(hit(r.selectorText))o+=r.cssText+'\n'}else if(r instanceof CSSFontFaceRule){if(fonts.has(r.style.getPropertyValue('font-family').replace(/["']/g,'')))o+=r.cssText+'\n'}else if(r.cssRules){const i=walk(r.cssRules);if(i&&!(r instanceof CSSKeyframesRule))o+=r.cssText.slice(0,r.cssText.indexOf('{'))+'{'+i+'}\n'}}return o};
  const small=[...document.styleSheets].map(s=>walk(s.cssRules)).join('\n');q('style').forEach(x=>x.remove());const st=document.createElement('style');st.textContent=small;document.head.append(st);
  document.title=n==='shop'?'Customer side demo':'Back end demo';const m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.append(m);if(!document.querySelector('meta[charset]')){const c=document.createElement('meta');c.setAttribute('charset','utf-8');document.head.prepend(c)}
  document.body.dataset.demo=n;return {html:document.documentElement.outerHTML,got}},n,CUT[n],shots);
 if(n==='shop')shots=r.got;
 const code=`window.wsdShop=${JSON.stringify(shop)};\n`+(n==='shop'?js+'\n'+formJs:js).replaceAll('</script','<\\/script');
 const html='<!doctype html>\n'+r.html.replace('</head>',()=>`<style>${n==='shop'?formCss:''}</style><style>${css}</style></head>`).replace(/<\/body>\s*<\/html>\s*$/,()=>`<script>${code}</script></body></html>`);
 fs.writeFileSync(path.join(out,n+'.html'),html); console.log(n,(html.length/1024).toFixed(0)+'KB'); await p.close();}
await b.close();
