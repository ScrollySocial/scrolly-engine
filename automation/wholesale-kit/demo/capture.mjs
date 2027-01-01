// Copies the plugin's real screens into single files for the sales page demo: node demo/capture.mjs <shop url> <crimson id> <an order id>
// Needs the practice shop running with the soap products (test-shop/seed-soap.php, then demo-data.php). Writes demo/raw/*.html; build.mjs finishes them.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), puppeteer=createRequire(import.meta.url)(path.join(here,'../../hyperframes-test/node_modules/puppeteer'));
const [B,CRIMSON,ORDER,SIDE]=process.argv.slice(2); // SIDE: shop or admin, so both can run at once
 fs.mkdirSync(path.join(here,'raw'),{recursive:true});
const b=await puppeteer.launch({headless:true});
const grab=async(p,name,keep)=>{
 const html=await p.evaluate(async(keepWords)=>{
  const data=async u=>{try{const r=await fetch(u);if(!r.ok)return'';const f=await r.blob();if(f.size>260000)return'';return await new Promise(d=>{const x=new FileReader();x.onload=()=>d(x.result);x.readAsDataURL(f)})}catch(e){return''}};
  const keep=new RegExp(keepWords), fonts=new Set(); document.querySelectorAll('body *').forEach(x=>{for(const q of [null,'::before','::after'])getComputedStyle(x,q).fontFamily.split(',').forEach(f=>fonts.add(f.trim().replace(/["']/g,'')))});
  const hit=s=>{if(keep.test(s))return true;return s.split(/,(?![^(]*\))/).some(one=>{const t=one.replace(/::?(before|after|hover|focus-visible|focus-within|focus|active|visited|checked|disabled|placeholder|selection|marker|-webkit-[\w-]+|-moz-[\w-]+|file-selector-button)(\([^)]*\))?/g,'').trim()||'*';try{return !!document.querySelector(t)}catch(e){return false}})};
  let css='';const walk=async(rules,base)=>{let o='';for(const r of rules){
   if(r instanceof CSSStyleRule){if(hit(r.selectorText))o+=r.cssText+'\n'}
   else if(r instanceof CSSFontFaceRule){const f=r.style.getPropertyValue('font-family').replace(/["']/g,'');if(!fonts.has(f))continue;const u=[...r.cssText.matchAll(/url\("?([^")]+)"?\)/g)].map(m=>m[1]).find(x=>/woff2|data:/.test(x))||([...r.cssText.matchAll(/url\("?([^")]+)"?\)/g)].map(m=>m[1]).find(x=>/woff/.test(x)));if(!u)continue;const d=u.startsWith('data:')?u:await data(new URL(u,base).href);if(d)o+=`@font-face{font-family:"${f}";font-weight:${r.style.getPropertyValue('font-weight')||'normal'};font-style:${r.style.getPropertyValue('font-style')||'normal'};src:url(${d}) format("${/woff2/.test(u+d.slice(0,40))?'woff2':'woff'}")}\n`}
   else if(r instanceof CSSMediaRule||r instanceof CSSSupportsRule){const i=await walk(r.cssRules,base);if(i)o+=(r instanceof CSSMediaRule?'@media '+r.media.mediaText:'@supports '+r.conditionText)+'{'+i+'}\n'}
   else if(r.cssRules){const i=await walk(r.cssRules,base);if(i&&!(r instanceof CSSKeyframesRule))o+=r.cssText.split('{')[0]+'{'+i+'}\n'}}return o};
  for(const s of document.styleSheets){let rules;try{rules=s.cssRules}catch(e){continue}if(s.media&&s.media.mediaText==='print')continue;const c=await walk(rules,s.href||location.href);css+=s.media&&s.media.mediaText&&s.media.mediaText!=='all'?`@media ${s.media.mediaText}{${c}}`:c}
  for(const m of [...new Set([...css.matchAll(/url\("?((?!data:)[^")]+)"?\)/g)].map(m=>m[1]))]){const d=/\.(svg|png|gif)(\?|$)/.test(m)?await data(new URL(m,location.href).href):'';css=css.split(m).join(d||'data:,')}
  for(const x of document.querySelectorAll('input,option,textarea')){if(x.type==='checkbox'||x.type==='radio')x.toggleAttribute('checked',x.checked);else if(x.tagName==='INPUT')x.setAttribute('value',x.type==='hidden'?'':x.value);else if(x.tagName==='OPTION')x.toggleAttribute('selected',x.selected)}
  for(const i of document.images){const s=i.getAttribute('src');if(s&&!s.startsWith('data:'))i.setAttribute('src',await data(i.src)||'data:,');i.removeAttribute('srcset');i.removeAttribute('sizes');i.removeAttribute('loading')}
  const d=document.documentElement.cloneNode(true);d.querySelectorAll('script,noscript,link,style,meta[name=generator],template,iframe').forEach(x=>x.remove());
  d.querySelectorAll('input[type=hidden]').forEach(x=>x.remove());
  d.querySelectorAll('*').forEach(x=>{for(const a of [...x.attributes])if(/^on/.test(a.name)||/localhost/.test(a.value))x.setAttribute(a.name==='href'?'href':a.name,a.name==='href'?'#':'')});
  const st=document.createElement('style');st.textContent=css.replace(/<\//g,'<\\/');d.querySelector('head').appendChild(st);return '<!doctype html>\n'+d.outerHTML},keep);
 const clean=html.replaceAll(/https?:\/\/localhost:\d+/g,'soapshop.example').replaceAll('owner@example.test','you@soapshop.example');fs.writeFileSync(path.join(here,'raw',name+'.html'),clean);console.log(name,(clean.length/1024).toFixed(0)+'KB',(await p.title()))};
const page=async(js=true,ctx=b)=>{const p=await ctx.newPage();if(!js){await p.setRequestInterception(true);p.on('request',r=>r.resourceType()==='script'?r.abort():r.continue())}await p.setViewport({width:1200,height:900});return p};
const go=(p,u)=>p.goto(B+u,{waitUntil:'load',timeout:60000});
try{
 if(SIDE!=='admin'){const s=await page(false);await go(s,'/wholesale/');await grab(s,'shop','wop|dialog')}
 if(SIDE!=='shop'){
 const a=await page();for(let i=0;i<2;i++)await go(a,'/wp-login.php');await a.evaluate(()=>{user_login.value='admin';user_pass.value='test-only-pass'});await Promise.all([a.waitForNavigation({timeout:60000}),a.click('#wp-submit')]);
 const K='wop|notice|button|updated';
 await go(a,'/wp-admin/admin.php?page=wc-orders');await grab(a,'orders',K);
 await go(a,'/wp-admin/admin.php?page=wc-orders&action=edit&id='+ORDER);await grab(a,'order',K);
 await go(a,'/wp-admin/admin.php?page='+(await a.evaluate(()=>[...document.querySelectorAll('#adminmenu a')].find(x=>x.textContent.trim()==='Wholesale page').href.split('page=')[1])));await grab(a,'settings',K);
 await go(a,'/wp-admin/post.php?action=edit&post='+CRIMSON);await a.evaluate(()=>[...document.querySelectorAll('.product_data_tabs a')].find(x=>x.textContent.trim()==='Wholesale').click());await new Promise(r=>setTimeout(r,800));await grab(a,'product',K)}
}finally{await b.close()}
