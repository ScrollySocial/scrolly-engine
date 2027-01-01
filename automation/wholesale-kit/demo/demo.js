/* The sales page demo. Two sides, one made-up shop: rules and orders are kept in this browser only, and nothing is sent anywhere.
   The minimum messages are word for word what includes/rules.php says. */
(function () {
	var page = document.body.dataset.demo, mem = {};
	function get(k, d) { try { return JSON.parse(localStorage.getItem('wsd-' + k)) || d; } catch (e) { return mem[k] || d; } }
	function put(k, v) { mem[k] = v; try { localStorage.setItem('wsd-' + k, JSON.stringify(v)); } catch (e) {} }
	if (window.parent !== window) document.documentElement.classList.add('wsd-in');
	var R = Object.assign({ set: 12, off: 50, minSets: 1, minTotal: 150, one: { price: '', set: '', min: 24 } }, get('rules', {}));
	var usd = function (n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
	var short = function (n) { return usd(n).replace('.00', ''); };
	var one = function (s, el) { return (el || document).querySelector(s); }, all = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
	function el(tag, text, cls) { var x = document.createElement(tag); if (text) x.textContent = text; if (cls) x.className = cls; return x; }
	var RETAIL = 9, STAR = 'Crimson Cinnamon';
	function rule(name) {
		var own = name === STAR ? R.one : {}, price = RETAIL * (100 - R.off) / 100, typed = String(own.price || '').trim();
		if (/^\d+(\.\d+)?%$/.test(typed)) price = RETAIL * (100 - parseFloat(typed)) / 100; else if (/^\$?\d+(\.\d+)?$/.test(typed)) price = parseFloat(typed.replace('$', ''));
		return { price: Math.round(price * 100) / 100, set: Math.max(1, parseInt(own.set, 10) || R.set), min: Math.max(0, parseInt(own.min, 10) || 0) };
	}
	function swap(side) { if (window.parent !== window) window.parent.postMessage('wsd-' + side, '*'); else location.href = side === 'shop' ? 'shop.html' : 'orders.html'; }
	var toastAt;
	function toast(t) { var x = one('.wsd-toast') || document.body.appendChild(el('div', '', 'wsd-toast')); x.setAttribute('role', 'status'); x.textContent = t; clearTimeout(toastAt); toastAt = setTimeout(function () { x.remove(); }, 2600); }
	function box(title) { var d = el('dialog', '', 'wsd'), h = el('h2', title); d.setAttribute('aria-label', title); d.appendChild(h); document.body.appendChild(d); d.addEventListener('close', function () { d.remove(); }); return d; }
	function go(d, list) { var p = el('div', '', 'go'); list.forEach(function (b) { var x = el('button', b[0], b[2] || ''); x.type = 'button'; x.addEventListener('click', b[1]); p.appendChild(x); }); d.appendChild(p); }
	function sums(o) { var t = el('table'); [['Products', o.items], ['Shipping', o.ship], [o.cert ? 'Sales tax (certificate added)' : 'Sales tax (8% in this demo)', o.tax], ['Total', o.total]].forEach(function (r) { var tr = el('tr'); tr.appendChild(el('td', r[0])); tr.appendChild(el('td', usd(r[1]))); t.appendChild(tr); }); return t; }
	function total(o) { o.items = o.lines.reduce(function (s, l) { return s + l.qty * l.price; }, 0); if (o.ship === undefined) o.ship = 13 + 5 * o.lines.reduce(function (s, l) { return s + l.qty / l.set; }, 0); o.tax = o.cert || o.retail ? 0 : Math.round(o.items * 8) / 100; o.total = o.items + o.ship + o.tax; return o; }
	var L = function (name, sets) { return { name: name, qty: sets * 12, price: 4.5, set: 12 }; };
	var SEED = [
		{ id: 100, who: 'Ann Moss', when: '2 hours ago', retail: true, ship: 10.1, lines: [{ name: 'Unscented', qty: 2, price: 9, set: 1 }] },
		{ id: 99, who: 'Pat Ellis', biz: 'Juniper & Co', po: 'J-88', cert: true, when: '1 day ago', lines: [L('Unscented', 1), L(STAR, 2), L('Amber Glow', 1), L('Indigo Tide', 1)] },
		{ id: 98, who: 'Chris Lowe', biz: 'The Blue Door Inn', po: '', cert: false, when: '2 days ago', lines: [L(STAR, 2), L('Amber Glow', 2)] },
		{ id: 97, who: 'Dana Reed', biz: 'Maple Street Gifts', po: '1042', cert: true, when: '3 days ago', lines: [L('Unscented', 2), L('Amber Glow', 1), L('Sunshine Splash', 1)] }
	].map(total);
	var orders = function () { return get('orders', []).concat(SEED); };

	/* ---------- customer side ---------- */
	if (page === 'shop') {
		document.body.classList.add('wsd-shop');
		var wop = one('.wop'), form = one('form', wop), rules = JSON.parse(wop.dataset.rules), cert = one('#wop-cert'), added = false;
		rules.minSets = R.minSets; rules.minTotal = R.minTotal; wop.dataset.rules = JSON.stringify(rules); wop.dataset.look = '';
		window.fetch = function () { return Promise.reject(new Error('demo')); };
		all('.wop-product').forEach(function (li) {
			var r = rule(li.dataset.name), s = all('.wop-name small', li), item = s[1].textContent.match(/Item \S+/)[0];
			li.dataset.set = r.set; li.dataset.min = r.min; li.dataset.low = r.price; one('.wop-qty input', li).dataset.price = r.price;
			s[0].textContent = r.set > 1 ? 'Set of ' + r.set + ' for ' + usd(r.set * r.price) + ' (' + usd(r.price) + ' each)' : usd(r.price) + ' each';
			s[1].textContent = 'Suggested retail ' + usd(RETAIL) + (r.min > 1 ? ' · Minimum ' + r.min : '') + ' · ' + item;
		});
		all('.wop-how li').forEach(function (li) {
			var b = one('strong', li), k = b.textContent, say = { 'Price:': usd(rule('').price) + ' a bar. Retail is ' + usd(RETAIL) + '.', 'Sets:': 'each set is ' + R.set + ' of the same bar.', 'Minimum order:': R.minSets + (R.minSets === 1 ? ' set' : ' sets') + ' (' + R.minSets * R.set + ' bars)' + (R.minTotal > 0 ? ', and at least ' + usd(R.minTotal) + ' before shipping' : '') + '. You can mix and match.' }[k];
			if (say) { li.textContent = ' ' + say; li.insertBefore(b, li.firstChild); }
		});
		var tag = el('span', '', 'wsd-file'); cert.after(tag);
		// Nobody's own file is ever picked: the button adds a pretend one.
		cert.addEventListener('click', function (e) { e.preventDefault(); added = !added; tag.textContent = added ? 'example-certificate.pdf added' : ''; });
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var lines = [], bad = [], sets = 0, sum = 0;
			all('.wop-product').forEach(function (li) { var r = rule(li.dataset.name), n = Math.max(0, parseInt(one('.wop-qty input', li).value, 10) || 0), q = n * r.set; if (!n) return; lines.push({ name: li.dataset.name, qty: q, price: r.price, set: r.set }); sets += n; sum += q * r.price; if (q < r.min) bad.push('The minimum for ' + li.dataset.name + ' is ' + r.min + '. You picked ' + q + '.'); });
			if (sets < R.minSets) bad.push('The wholesale minimum is ' + R.minSets + (R.minSets === 1 ? ' set' : ' sets') + '. Please add ' + (R.minSets - sets) + ' more.');
			if (R.minTotal > 0 && Math.round(sum * 100) / 100 < R.minTotal) bad.push('The wholesale minimum is ' + usd(R.minTotal) + ' before shipping. Your order is ' + usd(sum) + '.');
			var old = one('.wop-errors'); if (old) old.remove();
			if (bad.length) {
				var err = el('div', '', 'wop-errors'); err.setAttribute('role', 'alert'); bad.forEach(function (t) { err.appendChild(el('p', t)); });
				wop.insertBefore(err, wop.firstChild); err.scrollIntoView({ block: 'center' }); setTimeout(function () { one('.wop-qty input', form).dispatchEvent(new Event('input', { bubbles: true })); }, 0); return;
			}
			var o = total({ id: 101 + get('orders', []).length, who: 'You', biz: one('#wop-business').value.trim(), po: one('#wop-po').value.trim(), cert: added, when: 'Just now', fresh: true, lines: lines });
			var d = box('Your normal checkout'); d.appendChild(el('p', 'On your website, shops pay here the same way your other customers do.')); d.appendChild(sums(o));
			go(d, [['Place the demo order', function () {
				put('orders', [o].concat(get('orders', [])).slice(0, 5)); d.close();
				all('.wop-qty input').forEach(function (i) { i.disabled = false; i.value = 0; }); one('.wop-qty input').dispatchEvent(new Event('input', { bubbles: true })); added = false; tag.textContent = '';
				var t = box('Order placed'); t.appendChild(el('p', 'Nothing was charged. Now see it the way the shop owner does.')); go(t, [['See the back end', function () { t.close(); swap('owner'); }], ['Order again', function () { t.close(); window.scrollTo(0, 0); }, 'two']]); t.showModal();
			}], ['Back', function () { d.close(); }, 'two']]); d.showModal();
		});
		document.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) e.preventDefault(); });
		return;
	}

	/* ---------- back end ---------- */
	var nav = el('nav', '', 'wsd-nav'), at = location.hash.slice(1); nav.setAttribute('aria-label', 'Demo screens');
	var spot = page === 'settings' ? (at === 'certificates' ? 'certificates' : 'order-minimum') : page === 'order' ? 'orders' : page;
	[['orders', 'Orders', 'orders.html'], ['order-minimum', 'Order minimum', 'settings.html#order-minimum'], ['product', 'Product minimum', 'product.html'], ['certificates', 'Certificates', 'settings.html#certificates']].forEach(function (x) { var a = el('a', x[1]); a.href = x[2]; a.dataset.go = '1'; if (x[0] === spot) a.setAttribute('aria-current', 'page'); nav.appendChild(a); });
	document.body.insertBefore(nav, document.body.firstChild);
	var fit = function () { document.body.style.setProperty('padding-top', nav.offsetHeight + 'px', 'important'); }; fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
	window.addEventListener('hashchange', function () { location.reload(); });
	function saved(word) { var bar = el('div', '', 'wsd-save'), b = el('button', word, 'button button-primary button-large'), s = el('span'); s.setAttribute('role', 'status'); b.type = 'button'; bar.appendChild(b); bar.appendChild(s); document.body.appendChild(bar); b.addEventListener('click', function () { s.textContent = ''; var a = el('a', 'See it as a customer'); a.href = 'shop.html'; a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); swap('shop'); }); save(); s.appendChild(document.createTextNode('Saved. ')); s.appendChild(a); }); }
	function show(x) { setTimeout(function () { window.scrollTo(0, x.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 90); }, 80); }
	var save = function () {}, num = function (s, d) { var n = parseFloat(one(s).value); return n >= 0 ? n : d; };
	if (page === 'orders') {
		var list = one('#the-list'), proto = one('#order-99').cloneNode(true), pick = one('#wop-orders'), search = one('input[type=search]');
		var draw = function () {
			var w = search ? search.value.trim().toLowerCase() : ''; list.textContent = '';
			var shown = orders().filter(function (o) { return (!pick.value || (pick.value === 'retail') === !!o.retail) && (!w || [o.who, o.biz, o.po, o.id].join(' ').toLowerCase().indexOf(w) > -1); });
			shown.forEach(function (o) {
				var tr = proto.cloneNode(true), a = one('.order-view', tr), c = one('td.wop', tr); tr.id = 'order-' + o.id; if (o.fresh) tr.classList.add('wsd-hit', 'is-expanded'); one('.toggle-row', tr).addEventListener('click', function () { tr.classList.toggle('is-expanded'); });
				one('strong', a).textContent = '#' + o.id + ' ' + o.who; a.href = 'order.html#' + o.id; a.dataset.go = '1'; one('.order-preview', tr).remove();
				all('time', tr).forEach(function (t) { t.textContent = o.when; t.removeAttribute('title'); });
				c.textContent = ''; if (o.retail) c.textContent = '–'; else { c.appendChild(el('strong', 'Wholesale')); [o.biz, o.po ? 'PO ' + o.po : ''].forEach(function (t) { if (t) { c.appendChild(el('br')); c.appendChild(document.createTextNode(t)); } }); }
				one('.column-order_total', tr).textContent = usd(o.total); list.appendChild(tr);
			});
			if (!shown.length) { var tr = el('tr'), td = el('td', 'No orders found.'); td.colSpan = 7; tr.appendChild(td); list.appendChild(tr); }
			all('.subsubsub .count').forEach(function (c) { c.textContent = '(' + orders().length + ')'; });
		};
		draw(); pick.addEventListener('change', draw); if (search) search.addEventListener('input', draw);
		all('form').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); draw(); }); });
	}
	if (page === 'order') {
		var o = orders().filter(function (x) { return String(x.id) === at; })[0] || SEED[3], rows = one('#order_line_items'), items = all('tr.item', rows), shots = JSON.parse(one('#wsd-shots').textContent), line = items[0].cloneNode(true);
		rows.textContent = ''; o.lines.forEach(function (l) { var tr = line.cloneNode(true); one('.thumb img', tr).src = shots[l.name]; one('.wc-order-item-name', tr).textContent = l.name; var k = one('.wc-order-item-sku', tr); if (k) k.remove(); var m = one('.name .view', tr); if (m) { if (o.retail) m.remove(); else { all('tr', m).slice(1).forEach(function (x) { x.remove(); }); one('td', m).textContent = l.set > 1 ? 'sets of ' + l.set : 'yes'; } }
			one('.item_cost .view', tr).textContent = usd(l.price); one('.quantity .view', tr).textContent = '× ' + l.qty; one('.line_cost .view', tr).textContent = usd(l.qty * l.price); var tx = one('.line_tax', tr); if (tx) tx.textContent = o.tax ? usd(Math.round(l.qty * l.price * 8) / 100) : '–'; rows.appendChild(tr); });
		var ship = one('#order_shipping_line_items'); all('.line_cost .view', ship).forEach(function (x) { x.textContent = usd(o.ship); }); all('.line_tax', ship).forEach(function (x) { x.textContent = '–'; });
		var sum = { 'Items Subtotal:': o.items, 'Shipping:': o.ship, 'Sales tax:': o.tax, 'Order Total:': o.total, 'Paid:': o.total };
		all('.wc-order-totals tr').forEach(function (tr) { var l = one('.label', tr), k = l ? l.textContent.trim() : ''; if (k in sum) { one('.total', tr).textContent = usd(sum[k]); if (k === 'Sales tax:' && !o.tax) tr.remove(); } });
		var h = one('.woocommerce-order-data__heading'); h.textContent = 'Order #' + o.id + ' details'; var meta = one('.woocommerce-order-data__meta'); if (meta) meta.textContent = 'Paid ' + o.when.toLowerCase() + '. A made-up order.';
		all('.order_data_column .address').forEach(function (a) { a.textContent = ''; [o.who, o.biz, '5 Main St', 'Dallas, TX 75201'].forEach(function (t) { if (t) { a.appendChild(document.createTextNode(t)); a.appendChild(el('br')); } }); });
		var b = one('#wop-order'); if (o.retail) b.remove(); else {
			var inside = one('.inside', b), ps = all('p', inside).filter(function (p) { return !p.classList.contains('description'); }); ps.forEach(function (p) { p.remove(); });
			var top = [['Business', o.biz], ['PO number', o.po]].filter(function (x) { return x[1]; }).map(function (x) { var p = el('p'); p.appendChild(el('strong', x[0] + ':')); p.appendChild(document.createTextNode(' ' + x[1])); return p; });
			top.push(el('p', o.cert ? 'They added a resale certificate. It was emailed to you.' : 'No resale certificate on this order.'));
			if (o.cert) { var peek = el('button', 'See that email', 'wsd-peek'), hold = el('p'); peek.type = 'button'; hold.appendChild(peek); top.push(hold); peek.addEventListener('click', function () { var d = box('Wholesale order #' + o.id + ': resale certificate'), m = el('div', '', 'mail'); m.appendChild(el('p', 'Wholesale order #' + o.id + ' from ' + o.who + ' (' + o.biz + '). Their resale certificate is attached.')); m.appendChild(el('p', 'Keep this email: it\'s your record of the certificate. The file is now deleted from your website.')); m.appendChild(el('span', 'resale-certificate-order-' + o.id + '.pdf', 'pin')); d.appendChild(m); d.appendChild(el('p')); go(d, [['Close', function () { d.close(); }]]); d.showModal(); }); }
			top.reverse().forEach(function (p) { inside.insertBefore(p, inside.firstChild); });
			var lab = one('label', inside), ck = one('input', lab); lab.textContent = ''; lab.appendChild(ck); lab.appendChild(document.createTextNode(' Charge sales tax on future wholesale orders from this shop')); ck.checked = false;
		}
	}
	if (page === 'settings') {
		one('#wop-discount').value = R.off; one('#wop-set_size').value = R.set; one('#wop-min_sets').value = R.minSets; one('#wop-min_total').value = R.minTotal;
		save = function () { R.off = Math.min(99, num('#wop-discount', 50)); R.set = Math.max(1, Math.floor(num('#wop-set_size', 12))); R.minSets = Math.max(1, Math.floor(num('#wop-min_sets', 1))); R.minTotal = num('#wop-min_total', 0); put('rules', R); };
		saved('Save'); var hits = at === 'certificates' ? ['certificate', 'certificate_keep', 'certificate_email'] : ['min_sets', 'min_total'], first;
		hits.forEach(function (k) { var tr = one('#wop-' + k).closest('tr'); tr.classList.add('wsd-hit'); first = first || tr; });
		show(first);
	}
	if (page === 'product') {
		var f = { price: one('#_wop_price'), set: one('#_wop_set'), min: one('#_wop_min') }, now = one('#wsd-now');
		var tell = function () { var r = rule(STAR); now.textContent = usd(r.price) + ' each' + (r.set > 1 ? ', sets of ' + r.set : '') + (r.min > 1 ? ', minimum ' + r.min : ''); };
		f.price.value = R.one.price; f.set.value = R.one.set; f.min.value = R.one.min; f.price.placeholder = R.off + '% off retail'; f.set.placeholder = R.set; tell(); f.min.closest('p').classList.add('wsd-hit');
		save = function () { R.one = { price: f.price.value, set: f.set.value, min: f.min.value }; put('rules', R); tell(); }; saved('Update'); show(f.price.closest('p'));
	}
	all('form').forEach(function (x) { x.addEventListener('submit', function (e) { e.preventDefault(); }); });
	document.addEventListener('click', function (e) {
		var t = e.target.closest('a,button,input[type=file],input[type=submit]'); if (!t || t.dataset.go || t.closest('.wsd,.wsd-save') || t.classList.contains('wsd-peek') || t.classList.contains('toggle-row')) return;
		if (t.type === 'submit' && page === 'orders') return;
		e.preventDefault(); toast('This button isn’t part of the demo.');
	});
})();
