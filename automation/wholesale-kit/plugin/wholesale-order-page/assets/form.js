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
		if (tools && box.querySelector('[data-review]').textContent !== 'Keep shopping') box.querySelector('[data-review]').hidden = !(sets || extra || pieces);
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
	// Big shops: a few products from each category first, then one category, a search, or the order so far.
	var review = box.querySelector('[data-review]'), kept = box.querySelector('[data-kept]'), cats = all(box, '.wop-cat');
	var find = tools && tools.querySelector('[data-find]'), found = tools && tools.querySelector('[data-found]');
	var chips = tools ? all(tools, '[data-show]') : [], subs = tools ? all(tools, '[data-sub]') : [];
	var pick = tools && tools.querySelector('[data-pick]');
	var big = products.length > 30, show = '', sub = '', mine = false, room = 24;
	function filter() {
		var words = find ? find.value.toLowerCase().split(/\s+/).filter(Boolean) : [], n = 0;
		var browsing = big && !show && !words.length && !mine;
		cats.forEach(function (cat) {
			var match = 0, shown = 0, more = cat.querySelector('[data-all]'), limit = !big || mine ? Infinity : browsing ? 6 : room;
			all(cat, '.wop-product').forEach(function (li) {
				var yes = mine ? li.classList.contains('wop-on') : (!show || cat.dataset.cat === show) && (!sub || li.dataset.sub === sub) && words.every(function (w) { return li.dataset.find.indexOf(w) > -1; });
				match += yes ? 1 : 0;
				li.hidden = !yes || match > limit;
				shown += li.hidden ? 0 : 1;
			});
			var name = cat.querySelector('h3');
			more.hidden = match <= shown;
			more.textContent = browsing ? 'See all ' + match + (name ? ' in ' + name.textContent : '') : 'Show more (' + (match - shown) + ' left)';
			cat.hidden = !match; n += match;
		});
		if (found) found.textContent = mine ? (n ? 'Your order: ' + count(n, 'product', 'products') : 'Nothing in your order yet.') : !(words.length || show) ? '' : n ? count(n, 'product', 'products') : 'Nothing matches. Try a shorter word.';
		chips.forEach(function (c) { c.setAttribute('aria-pressed', !mine && c.dataset.show === show ? 'true' : 'false'); });
		if (pick) { pick.value = mine ? '|' : show + '|' + sub; if (pick.selectedIndex < 0) pick.value = show + '|'; }
		var any = 0;
		subs.forEach(function (c) { c.hidden = mine || c.dataset.in !== show; any += c.hidden ? 0 : 1; c.setAttribute('aria-pressed', c.dataset.sub === sub ? 'true' : 'false'); });
		if (subs.length) subs[0].parentNode.hidden = any < 2;
		if (mine) all(box, '.wop-on details').forEach(function (d) { d.open = true; });
		review.textContent = mine ? 'Keep shopping' : 'Review order';
	}
	function top() { (tools || form).scrollIntoView({ block: 'start' }); var y = form.getBoundingClientRect().top; if (y < 0) window.scrollBy(0, y - 40); }
	function go(cat, inside) { show = cat; sub = inside; mine = false; room = 24; filter(); top(); }
	if (tools) {
		tools.hidden = false;
		var most = 0, per = {};
		subs.forEach(function (c) { per[c.dataset.in] = (per[c.dataset.in] || 0) + 1; most = Math.max(most, per[c.dataset.in]); });
		tools.classList.toggle('wop-few', chips.length < 10 && most < 10);
		// The bar stays on screen, so it needs the page's own background behind it.
		for (var el = box; el; el = el.parentElement) {
			var bg = getComputedStyle(el).backgroundColor;
			if (bg && bg !== 'transparent' && !/, 0\)$/.test(bg)) { box.style.setProperty('--wop-page', bg); break; }
		}
		find.addEventListener('input', function () { mine = false; show = ''; sub = ''; room = 24; filter(); });
		find.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
		chips.forEach(function (c) { c.addEventListener('click', function () { find.value = ''; go(c.dataset.show, ''); }); });
		if (pick) pick.addEventListener('change', function () { var to = pick.value.split('|'); find.value = ''; go(to[0], to[1]); });
		subs.forEach(function (c) { c.addEventListener('click', function () { go(show, sub === c.dataset.sub ? '' : c.dataset.sub); }); });
		cats.forEach(function (cat) {
			cat.querySelector('[data-all]').addEventListener('click', function () {
				if (!show && !find.value.trim()) { go(cat.dataset.cat, ''); return; }
				var next = all(cat, '.wop-product').filter(function (li) { return !li.hidden; }).length;
				room += 24; filter();
				var li = all(cat, '.wop-product').filter(function (x) { return !x.hidden; })[next], to = li && li.querySelector('input,summary');
				if (to) to.focus({ preventScroll: true });
			});
		});
		review.addEventListener('click', function () { mine = !mine; filter(); top(); });
	}
	// An order that isn't checked out yet is kept in this browser, so a refresh or a closed tab doesn't lose it.
	var KEY = 'wholesale-order', inputs = all(box, '.wop-qty input');
	function store(what) { try { if (what) localStorage.setItem(KEY, what); else localStorage.removeItem(KEY); } catch (e) {} }
	function picked() { var o = {}; inputs.forEach(function (i) { if (parseInt(i.value, 10) > 0) o[i.name] = i.value; }); return o; }
	// What's saved is newer than the cart, because checking out clears it. After an error, keep what was just sent.
	var old = null;
	try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
	if (box.querySelector('.wop-errors')) save();
	else if (old && old.at > Date.now() - 30 * 864e5) {
		inputs.forEach(function (i) {
			var n = Math.min(+i.max, parseInt((old.picks || {})[i.name], 10) || 0);
			if (n !== (parseInt(i.value, 10) || 0)) { i.value = n; kept.hidden = !Object.keys(old.picks).length; }
		});
	}
	kept.querySelector('[data-clear]').addEventListener('click', function () { inputs.forEach(function (i) { i.value = 0; }); kept.hidden = true; mine = false; update(); filter(); update(); });
	function save() { store(JSON.stringify({ at: Date.now(), picks: picked() })); }
	form.addEventListener('submit', function () { store(''); });
	box.addEventListener('input', save);
	box.addEventListener('click', function (e) { if (e.target.closest('.wop-step,[data-clear]')) save(); });
	update();
	filter();
});
