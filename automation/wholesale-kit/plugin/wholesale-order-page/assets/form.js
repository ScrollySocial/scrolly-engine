/* Plus and minus buttons, search, categories and the running total. The server checks every number again. */
document.querySelectorAll('.wop').forEach(function (box) {
	if (box.dataset.on) return;
	box.dataset.on = '1';
	var r = JSON.parse(box.dataset.rules), out = box.querySelector('[data-total]'), form = box.querySelector('form'), tools = box.querySelector('.wop-tools');
	var all = function (el, q) { return Array.prototype.slice.call(el.querySelectorAll(q)); };
	var products = all(box, '.wop-product').map(function (li) {
		var d = li.dataset;
		return { li: li, set: +d.set, mix: +d.mix, min: +d.min, addon: +d.addon, cat: +d.cat, name: d.name, inputs: all(li, '.wop-qty input'), state: li.querySelector('[data-state]') };
	});
	function money(n) {
		var whole = Math.abs(n - Math.round(n)) < 0.005, p = n.toFixed(whole ? 0 : r.decimals).split('.');
		p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, r.comma);
		return r.format.replace(/&nbsp;/g, '\u00a0').replace('%1$s', r.symbol).replace('%2$s', p.join(r.point));
	}
	function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
	function update() {
		var sets = 0, pieces = 0, extra = 0, total = 0, need = '', cats = {};
		products.forEach(function (p) {
			var typed = 0, qty = 0, cost = 0;
			p.inputs.forEach(function (i) {
				var n = Math.max(0, parseInt(i.value, 10) || 0), q = p.mix ? n : n * p.set;
				typed += n; qty += q; cost += q * i.dataset.price;
			});
			var done = p.mix ? Math.floor(qty / p.set) : typed, over = p.mix ? qty % p.set : 0, say = '';
			if (p.addon) extra += done; else { sets += done; pieces += qty; }
			total += cost;
			if (p.cat) cats[p.cat] = (cats[p.cat] || 0) + qty;
			if (qty) {
				say = count(qty, 'piece', 'pieces') + ', ' + money(cost);
				if (over) { say += '. Add ' + (p.set - over) + ' more to fill the set of ' + p.set + '.'; need = need || p.name + ' needs ' + (p.set - over) + ' more'; }
				else if (qty < p.min) { say += '. The minimum is ' + p.min + '.'; need = need || p.name + ' has a minimum of ' + p.min; }
			}
			if (p.state.textContent !== say) p.state.textContent = say;
			p.state.classList.toggle('wop-need', !!(qty && (over || qty < p.min)));
			p.li.classList.toggle('wop-on', !!qty);
		});
		r.catMins.forEach(function (c) { if (cats[c.id] && cats[c.id] < c.min) need = need || 'the minimum for ' + c.name + ' is ' + c.min; });
		total = Math.round(total * 100) / 100;
		var parts = [];
		if (pieces || !total) parts.push(count(sets, 'set', 'sets'), count(pieces, r.piece, r.pieces));
		if (extra) parts.push(count(extra, 'add-on', 'add-ons'));
		parts.push(money(total) + (total ? ' + shipping' : ''));
		if (sets < r.minSets) need = need || 'the minimum is ' + count(r.minSets, 'set', 'sets');
		else if (total < r.minTotal) need = need || 'the minimum is ' + money(r.minTotal);
		if (need) parts.push(need);
		out.textContent = parts.join(' · ');
	}
	box.addEventListener('click', function (e) {
		var b = e.target.closest('.wop-step');
		if (!b) return;
		var i = b.parentNode.querySelector('input');
		i.value = Math.max(0, Math.min(+i.max, (parseInt(i.value, 10) || 0) + +b.dataset.step));
		update();
	});
	box.addEventListener('input', function (e) { if (e.target.closest('.wop-qty')) update(); });
	// Send only what was picked, so a big shop's page stays under the server's limit on fields.
	form.addEventListener('submit', function () {
		var empty = all(form, '.wop-qty input').filter(function (i) { return !(parseInt(i.value, 10) !== 0 && i.value !== ''); });
		empty.forEach(function (i) { i.disabled = true; });
		setTimeout(function () { empty.forEach(function (i) { i.disabled = false; }); }, 1000);
	});
	if (tools) {
		var find = tools.querySelector('[data-find]'), found = tools.querySelector('[data-found]'), chips = all(tools, '.wop-chip'), show = '';
		var filter = function () {
			var words = find.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
			all(box, '.wop-cat').forEach(function (cat) {
				var any = 0;
				all(cat, '.wop-product').forEach(function (li) {
					var yes = (!show || cat.dataset.cat === show) && words.every(function (w) { return li.dataset.find.indexOf(w) > -1; });
					li.hidden = !yes; any += yes ? 1 : 0;
				});
				cat.hidden = !any; n += any;
			});
			found.textContent = words.length || show ? (n ? count(n, 'product', 'products') : 'Nothing matches. Try a shorter word.') : '';
		};
		tools.hidden = false;
		find.addEventListener('input', filter);
		find.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
		chips.forEach(function (c) {
			c.addEventListener('click', function () {
				show = c.dataset.show;
				chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
				filter();
			});
		});
	}
	update();
});
