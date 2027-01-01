// A pretend shopper for the test shop on one port: visits pages, fills in the wholesale page, pays.
export const shopOn = (B) => {
class Shopper {
  jar = {}; nonce = '';
  async go(path, opt = {}) {
    const began = Date.now();
    const r = await fetch(path.startsWith('http') ? path : B + path, { redirect: 'manual', ...opt, headers: { cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; '), ...(this.nonce ? { Nonce: this.nonce } : {}), ...opt.headers } });
    if (Date.now() - began > 3000) console.log(`      slow: ${((Date.now() - began) / 1000).toFixed(1)}s ${opt.method ?? 'GET'} ${path.slice(0, 90)}`);
    for (const c of r.headers.getSetCookie()) { const [k, ...v] = c.split(';')[0].split('='); this.jar[k] = v.join('='); }
    if (r.headers.get('nonce')) this.nonce = r.headers.get('nonce');
    return r;
  }
  async html(path) { return (await this.go(path)).text(); }
  // Fill in the wholesale page and press "Check out"
  async order(sets, { cert, certName = 'cert.pdf', remove, nonce, business = 'Corner Shop', po = '' } = {}) {
    const page = await this.html('/wholesale/');
    const f = new FormData();
    f.set('wop_order', '1'); f.set('wop_end', '1'); f.set('_wop_order', nonce ?? page.match(/name="_wop_order" value="([^"]+)"/)[1]);
    for (const [id, n] of Object.entries(sets)) f.set(`sets[${id}]`, String(n));
    f.set('wop_business', business); f.set('wop_po', po);
    if (cert) f.set('wop_cert', cert, certName);
    if (remove) f.set('wop_cert_remove', '1');
    const r = await this.go('/wholesale/', { method: 'POST', body: f });
    const text = r.status === 200 ? await r.text() : '';
    return { to: r.headers.get('location') || '', errors: [...(text.match(/class="wop-errors"[\s\S]*?<\/div>/)?.[0].matchAll(/<p>(.*?)<\/p>/g) ?? [])].map((m) => m[1].replace(/&#0?39;|&#8217;/g, "'")), text };
  }
  async api(path, body) { const r = await this.go('/wp-json/wc/store/v1' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}); return { status: r.status, ...(await r.json()) }; }
  addr(email, state = 'TX') { return { first_name: 'Sam', last_name: 'Buyer', company: 'Corner Shop', address_1: '5 Main St', city: 'Dallas', state, postcode: '75201', country: 'US', email, phone: '5555550100' }; }
  async cart(email = 'shop@example.test') { const a = this.addr(email); await this.api('/cart'); return this.api('/cart/update-customer', { billing_address: a, shipping_address: a }); }
  // The newer block checkout
  async pay(email = 'shop@example.test') { const a = this.addr(email); await this.cart(email); return this.api('/checkout', { billing_address: a, shipping_address: a, payment_method: 't_card' }); }
  // The classic checkout
  async payClassic(email = 'shop@example.test') {
    const page = await this.html('/classic-checkout/');
    const n = page.match(/name="woocommerce-process-checkout-nonce" value="([^"]+)"/)?.[1];
    const a = this.addr(email), p = new URLSearchParams({ 'woocommerce-process-checkout-nonce': n, payment_method: 't_card' });
    for (const [k, v] of Object.entries(a)) { p.set('billing_' + k, v); p.set('shipping_' + k, v); }
    const m = page.match(/name="shipping_method\[0\]"[^>]*value="([^"]+)"/)?.[1]; if (m) p.set('shipping_method[0]', m);
    return (await this.go('/?wc-ajax=checkout', { method: 'POST', body: p })).json();
  }
}
const state = async (q, body) => (await fetch(`${B}/?t_state=${q}`, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body) })).json();
return { Shopper, state };
};
