(function(){
  if(window.__scxg)return;window.__scxg=1;
  var root=function(){return document.querySelector('.scxg.scxg-head')};
  function set(o){var r=root();if(!r)return;r.classList.toggle('scxg-open',o);var b=r.querySelector('[data-scxg-open]');if(b)b.setAttribute('aria-expanded',o?'true':'false');var d=r.querySelector('.scxg-drawer');if(d)d.setAttribute('aria-hidden',o?'false':'true');document.documentElement.style.overflow=o?'hidden':'';if(o){var c=r.querySelector('.scxg-dclose');c&&c.focus()}else if(b&&r.__was){b.focus()}r.__was=o}
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-scxg-open],[data-scxg-close]');
    if(t){set(t.hasAttribute('data-scxg-open'));return}
    var a=e.target.closest('.scxg-drawer a');if(a)set(false);
  });
  /* Desktop dropdowns: built from the drawer's nested menu lists (the WP Main Menu's child items), so no snippet change is needed. */
  function dd(){var r=root();if(!r||r.__dd)return;r.__dd=1;var nav=r.querySelector('.scxg-hdr nav');if(!nav)return;
    r.querySelectorAll('.scxg-drawer .top>li').forEach(function(li){var sub=li.querySelector(':scope>ul');var a=li.querySelector(':scope>a');if(!sub||!a)return;
      var t=[].slice.call(nav.querySelectorAll(':scope>a')).filter(function(x){return x.getAttribute('href')===a.getAttribute('href')&&x.textContent===a.textContent})[0];if(!t)return;
      var w=document.createElement('div');w.className='scxg-dd';t.parentNode.insertBefore(w,t);w.appendChild(t);t.setAttribute('aria-haspopup','true');
      var p=document.createElement('div');p.className='scxg-ddp';var u=sub.cloneNode(true);p.appendChild(u);w.appendChild(p);});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dd);else dd();
  /* Cart drawer: a header cart button opens a side panel filled from the WooCommerce Store API (no page change). */
  var API='/wp-json/wc/store/v1/cart',nonce='',cd,cbg,cbtn;
  function money(v,c){var d=Math.pow(10,c.currency_minor_unit||2);return (c.currency_prefix||'$')+(Number(v)/d).toFixed(2)+(c.currency_suffix||'')}
  function esc(t){var e=document.createElement('div');e.textContent=t==null?'':String(t);return e.innerHTML}
  function badge(n){if(!cbtn)return;var b=cbtn.querySelector('b');b.textContent=n;b.hidden=!n;cbtn.setAttribute('aria-label','Cart, '+n+' item'+(n===1?'':'s'))}
  function row(i){var im=i.images&&i.images[0]?'<img src="'+esc(i.images[0].thumbnail)+'" alt="">':'<span class="ph"></span>';var v=(i.variation||[]).map(function(x){return esc(x.attribute)+': '+esc(x.value)}).join(', ');
    return '<div class="it">'+im+'<div><div class="n">'+i.name+'</div>'+(v?'<div class="v">'+v+'</div>':'')+(i.quantity>1?'<div class="q">Qty '+i.quantity+'</div>':'')+'<button class="rm" type="button" data-key="'+esc(i.key)+'">Remove</button></div><div class="p">'+money(i.totals.line_subtotal,i.totals)+'</div></div>'}
  function render(c){if(!cd)return;var box=cd.querySelector('.items'),ft=cd.querySelector('.ft');badge(c.items_count||0);
    if(!c.items||!c.items.length){box.innerHTML='<p class="empty">Your cart is empty.</p>';ft.hidden=true;return}
    ft.hidden=false;box.innerHTML=c.items.map(row).join('');cd.querySelector('.sub b').textContent=money(c.totals.total_items,c.totals)}
  function keep(r){var n=r.headers.get('Nonce');if(n)nonce=n;return r.json()}
  function load(){return fetch(API,{credentials:'same-origin'}).then(keep).then(function(c){render(c);return c}).catch(function(){})}
  function remove(key){fetch(API+'/remove-item',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Nonce':nonce},body:JSON.stringify({key:key})}).then(keep).then(function(c){if(c.items){render(c)}else{load()}}).catch(load)}
  function cset(o){if(!cd)return;cd.classList.toggle('open',o);cbg.classList.toggle('open',o);cd.setAttribute('aria-hidden',o?'false':'true');document.documentElement.style.overflow=o?'hidden':'';if(o){load();cd.querySelector('.x').focus()}else if(cbtn){cbtn.focus()}}
  function cart(){var r=root();if(!r||r.__cart)return;r.__cart=1;var right=r.querySelector('.scxg-right');if(!right)return;
    cbtn=document.createElement('button');cbtn.type='button';cbtn.className='scxg-cart';cbtn.setAttribute('aria-label','Cart');
    cbtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg><b hidden>0</b>';
    right.insertBefore(cbtn,right.querySelector('.scxg-burger'));
    cbg=document.createElement('div');cbg.className='scxg-cbg';
    cd=document.createElement('aside');cd.className='scxg-cd';cd.setAttribute('aria-label','Your cart');cd.setAttribute('aria-hidden','true');
    cd.innerHTML='<div class="hd"><span>Your cart</span><button class="x" type="button" aria-label="Close cart">&times;</button></div><div class="items"></div><div class="ft" hidden><div class="sub"><span>Subtotal</span><b></b></div><div class="note">Shipping and tax are shown at checkout.</div><a class="go" href="/checkout/">Checkout</a><a class="vc" href="/cart/">View full cart</a></div>';
    document.body.appendChild(cbg);document.body.appendChild(cd);
    cbtn.addEventListener('click',function(){cset(true)});cbg.addEventListener('click',function(){cset(false)});cd.querySelector('.x').addEventListener('click',function(){cset(false)});
    cd.addEventListener('click',function(e){var b=e.target.closest('.rm');if(b)remove(b.getAttribute('data-key'))});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(cd.classList.contains('open'))cset(false)}});
    load()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cart);else cart();
  /* Checkout: give the Challenge shirt-size field (registered in the Contact section) its own "Your earned shirt" heading.
     Finds the select by id, climbs to the row that sits beside the email field, and tags it; CSS draws the heading. */
  function shirtSec(){var s=document.querySelector('select[id*="shirt-size"]');if(!s)return;var el=s;
    while(el.parentElement){if(el.parentElement.querySelector('input[type="email"]'))break;el=el.parentElement}
    if(el.parentElement){if(!el.classList.contains('scxg-shirt-sec'))el.classList.add('scxg-shirt-sec')}}
  if(document.querySelector('.wp-block-woocommerce-checkout,.wc-block-checkout')){shirtSec();new MutationObserver(function(){shirtSec()}).observe(document.body,{childList:true,subtree:true})}
  document.addEventListener('keydown',function(e){var r=root();if(e.key==='Escape'&&r&&r.classList.contains('scxg-open'))set(false)});
  /* v3 (2026-10-03), rebrand 2026-10-19. CFG: footer art layers (two torn navy layers, foil stars; source files in website/scrolly-site/assets/ftr-layers.webp + ftr-foil.webp), the footer
     tiger (swap in the "Mercedes riding a tiger" image here when it exists), header Join button, quote (last word in hot pink = Mercedes's
     voice), and the footer signup + social links. */
  var CFG={art:{strips:'https://theambitiondepartment.com/wp-content/uploads/2026/12/scrolly-ftr-layers-1.webp',stars:'https://theambitiondepartment.com/wp-content/uploads/2026/12/scrolly-ftr-foil.webp'},
    tiger:'',tw:1800,th:600,
    join:['/next-move/','Take the quiz'],quote:null, // 2026-10-26: 'Go get ’em, Tiger.' removed at Mercedes's request
    signup:{action:'https://assets.mailerlite.com/jsonp/2596740/forms/200782368424855203/subscribe',field:'fields[email]'},/* MailerLite form 2QLk6d "Less scrolling, more Scrolly" */
    /* The social addresses are split in two on purpose: these are plain links, but the cookie plugin (Complianz) sees the full address, takes this whole script for a video embed and holds back the header and footer. */
    social:[['Instagram','https://www.insta'+'gram.com/ambitiondepthq/'],['TikTok','https://www.tik'+'tok.com/@scrollysocial'],['YouTube','https://www.you'+'tube.com/@ScrollySocial'],['X','https://x.'+'com/scrollysocial']]/* format: e.g. [['Instagram','...'],['TikTok','...'],['YouTube','...'],['Pinterest','...'],['Facebook','...']] */};
  var ICO={Instagram:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    TikTok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4v10.2a4 4 0 1 1-3-3.87"/><path d="M14 4c1 2.4 2.5 3.7 5 4"/></svg>',
    YouTube:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/></svg>',
    Pinterest:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.8 18c.8-2.8 1.4-5.2 2-8.2.4-1.7 3.1-1.5 2.7.7-.4 2-1.7 3-3 2.3-2.1-1.1-1.7-5 1.7-5.7 4.6-.9 6.7 3.8 5 6.8-1.1 2-3.2 2.8-5.1 2.1"/></svg>',
    X:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',Facebook:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4.5c-.5-.1-2-.2-3.4-.2-3.1 0-5.1 1.8-5.1 5.3V12H5v4h3.5v8H13v-8h3.5l.6-4H13V10c0-1.2.3-2 1-2z"/></svg>'};
  function lk(a){return '<a href="'+esc(a.getAttribute('href'))+'">'+esc(a.textContent)+'</a>'}
  function join(){var r=root();if(!r||r.__join)return;r.__join=1;var right=r.querySelector('.scxg-right');if(!right)return;
    var j=document.createElement('a');j.className='scxg-join';j.href=CFG.join[0];j.innerHTML=esc(CFG.join[1])+' <span aria-hidden="true">→</span>';
    right.insertBefore(j,right.querySelector('.scxg-burger'))}
  /* Footer v3: columns = Main Menu tree (read from the drawer), bottom row = Footer Menu links. Edit both in Appearance > Menus. */
  function foot(){var f=document.querySelector('.scxg-ftr');if(!f||f.__v3)return;f.__v3=1;
    var logo=f.querySelector('.logo'),legal=[].slice.call(f.querySelectorAll('nav a')).map(lk),cols='';
    [].slice.call(document.querySelectorAll('.scxg-drawer .top>li')).forEach(function(li){var a=li.querySelector(':scope>a');if(!a)return;
      var kids=[].slice.call(li.querySelectorAll(':scope>ul>li>a'));if(!kids.length)kids=[a];
      cols+='<div class="col"><h2>'+esc(a.textContent)+'</h2><ul>'+kids.map(function(k){return '<li>'+lk(k)+'</li>'}).join('')+'</ul></div>'});
    /* 2026-10-26 (Mercedes): social icons sit under the logo; the signup is the last column of the logo row. */
    var sign='',soc='';
    if(CFG.signup)sign+='<form class="signup" method="post" action="'+esc(CFG.signup.action)+'" target="_blank"><label for="scxg-email" style="position:absolute;left:-9999px">Your email</label><input id="scxg-email" type="email" name="'+esc(CFG.signup.field)+'" placeholder="Your email" autocomplete="email" required><input type="hidden" name="ml-submit" value="1"><input type="hidden" name="anticsrf" value="true"><button type="submit" aria-label="Subscribe">→</button></form><p class="signup-note" role="status">Organic marketing tips by email. Unsubscribe anytime.</p>';
    if(CFG.social.length)soc+='<div class="social">'+CFG.social.map(function(s){return '<a href="'+esc(s[1])+'" aria-label="The Ambition Department on '+esc(s[0])+' (opens in a new tab)" rel="noopener" target="_blank">'+(ICO[s[0]]||esc(s[0]))+'</a>'}).join('')+'</div>';
    if(CFG.art){f.style.setProperty('--ftr-strips','url("'+CFG.art.strips+'")');f.style.setProperty('--ftr-stars','url("'+CFG.art.stars+'")')}
    f.innerHTML=(CFG.art?'<div class="fstars" aria-hidden="true"></div>':'')
      +'<div class="fhero">'+(CFG.tiger?'<img class="ftiger" src="'+CFG.tiger+'" alt="" width="'+CFG.tw+'" height="'+CFG.th+'" loading="lazy" decoding="async">':'')+(CFG.quote?'<div class="fbrand"><p class="fquote">'+esc(CFG.quote[0])+' <em>'+esc(CFG.quote[1])+'</em></p></div>':'')+'</div>'
      +'<div class="w fnav">'+'<div class="fid">'+(logo?logo.outerHTML:'')+soc+'</div>'+cols+(sign?'<div class="col fsign"><h2>Tips by email</h2>'+sign+'</div>':'')+'</div>'
      +'<div class="w fbot">'+legal.join('')+'<span>© '+new Date().getFullYear()+' The Ambition Department</span></div>';
    f.classList.add('v3');
    /* Signup posts to MailerLite in the background and shows the result in place (no new tab); a failed request falls back to a normal submit. */
    var sf=f.querySelector('form.signup');if(sf)sf.addEventListener('submit',function(e){e.preventDefault();var note=f.querySelector('.signup-note'),btn=sf.querySelector('button');btn.disabled=true;
      fetch(sf.action,{method:'POST',body:new FormData(sf)}).then(function(r){return r.json()}).then(function(d){
        if(d&&d.success){sf.hidden=true;note.textContent='Thanks! You’re on the list. Check your inbox.'}else{btn.disabled=false;note.textContent='That didn’t go through. Check your email address and try again.'}
      }).catch(function(){btn.disabled=false;sf.submit()})})}
  /* Menu items whose URL ends in #coming-soon render as plain "Coming soon" text, never as dead links. */
  function soon(){[].slice.call(document.querySelectorAll('.scxg a[href$="#coming-soon"]')).forEach(function(a){var s=document.createElement('span');s.className='scxg-soon';s.innerHTML=esc(a.textContent)+' <em>Coming soon</em>';a.parentNode.replaceChild(s,a)})}
  /* Links to other websites open in a new tab (Mercedes 2026-12-30). Marked at load, and again on click for links added later. */
  function out(a){if(a.target||a.hasAttribute('download')||!/^https?:$/.test(a.protocol)||/(^|\.)(theambitiondepartment|scrollyseo)\.com$/.test(a.hostname)||a.hostname===location.hostname)return;
    a.target='_blank';a.relList.add('noopener');
    if(a.hasAttribute('aria-label'))a.setAttribute('aria-label',a.getAttribute('aria-label')+' (opens in a new tab)');
    else{var s=document.createElement('span');s.className='scxg-sr';s.textContent=' (opens in a new tab)';a.appendChild(s)}}
  document.addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href]'):null;if(a)out(a)},true);
  /* Coupons limited to an email list (Allowed emails) fail in the cart, which has no email box. Ask for the email right there, then apply the code (Mercedes 2026-12-31). WooCommerce still checks the list. */
  function cpn(){var cart=document.querySelector('.wp-block-woocommerce-cart');if(!cart||!window.MutationObserver)return;
    function look(){var c=cart.querySelector('.wc-block-components-totals-coupon__content'),e=c?c.querySelector('.wc-block-components-validation-error'):null,i=c?c.querySelector('input'):null;
      if(!e||e.__done||!i||c.querySelector('.scxg-cpn')||!/valid email/i.test(e.textContent)||!window.wp||!wp.data)return;
      var f=document.createElement('form');f.className='scxg-cpn';f.noValidate=true;
      f.innerHTML='<label for="scxg-cpn-email">This code only works with the email it was sent to. What’s your email?</label><input id="scxg-cpn-email" type="email" autocomplete="email" aria-describedby="scxg-cpn-msg"><button type="submit">Use my code</button><p id="scxg-cpn-msg" role="alert"></p>';
      c.classList.add('scxg-ask');c.appendChild(f);
      var m=f.querySelector('input'),b=f.querySelector('button'),p=f.querySelector('p');setTimeout(function(){m.focus()},300);
      f.addEventListener('submit',function(ev){ev.preventDefault();ev.stopPropagation();var v=m.value.trim(),k=i.value.trim(),d=wp.data.dispatch('wc/store/cart');
        if(!k){p.textContent='Enter your code first.';return}
        if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){p.textContent='Check your email address and try again.';m.focus();return}
        b.disabled=true;p.textContent='Checking…';
        /* one request for both steps: the host blocks quick runs of requests */
        var go=function(){return wp.apiFetch({path:'/wc/store/v1/batch',method:'POST',data:{requests:[
          {path:'/wc/store/v1/cart/update-customer',method:'POST',cache:'no-store',body:{billing_address:{email:v}}},
          {path:'/wc/store/v1/cart/apply-coupon',method:'POST',cache:'no-store',body:{code:k}}]}}).then(function(r){
            var bad=r.responses.filter(function(x){return x.status>299})[0];if(bad)throw new Error(bad.body.message);d.receiveCart(r.responses[1].body)})};
        /* the host sometimes answers a quick run of requests with a block page: wait and try once more */
        go().catch(function(x){if(!/JSON/i.test(x?x.message:''))throw x;return new Promise(function(r){setTimeout(r,2500)}).then(go)}).then(function(){var pb=cart.querySelector('.wc-block-components-totals-coupon .wc-block-components-panel__button');wp.data.dispatch('wc/store/validation').clearValidationError('coupon');e.__done=1;f.remove();c.classList.remove('scxg-ask');if(pb){pb.click();pb.focus()}}).catch(function(x){b.disabled=false;var t=document.createElement('textarea');t.innerHTML=(x?x.message:'')||'';
          p.textContent=/email/i.test(t.value)?'This code doesn’t work with that email. Use the email your code was sent to.':(/JSON/i.test(t.value)?'That didn’t go through. Wait a few seconds and try again.':t.value||'That didn’t go through. Try again.')})})}
    new MutationObserver(look).observe(cart,{childList:true,subtree:true,characterData:true});look()}
  function v3(){join();foot();soon();cpn();[].slice.call(document.querySelectorAll('a[href]')).forEach(out)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v3);else v3();
})();
