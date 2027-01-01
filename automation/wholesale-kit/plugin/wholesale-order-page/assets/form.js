/* Plus and minus buttons, search, categories and the running total. The server checks every number again. */
document.querySelectorAll('.wop').forEach(function (box) {
	if (box.dataset.on) return;
	box.dataset.on = '1';
	var r = JSON.parse(box.dataset.rules), out = box.querySelector('[data-total]'), form = box.querySelector('form'), tools = box.querySelector('.wop-tools');
	var all = function (el, q) { return Array.prototype.slice.call(el.querySelectorAll(q)); };
	var products = all(box, '.wop-product').map(function (li, at) {
		var d = li.dataset;
		return { li: li, at: at, home: li.closest('.wop-cat'), top: li.closest('.wop-cat').dataset.cat, sold: +d.sold, made: +d.made, low: +d.low, set: +d.set, mix: +d.mix, min: +d.min, addon: +d.addon, cat: +d.cat, name: d.name, inputs: all(li, '.wop-qty input'), state: li.querySelector('[data-state]') };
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
		if (box.querySelector('[data-review]').textContent !== 'Keep shopping') box.querySelector('[data-review]').hidden = !(sets || extra || pieces);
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
	// Big shops: Bestsellers, New and a few products from each category first. Then one category, a search, or the order so far.
	var review = box.querySelector('[data-review]'), kept = box.querySelector('[data-kept]'), note = box.querySelector('[data-note]'), cats = all(box, '.wop-cat');
	var q = function (s) { return tools && tools.querySelector(s); };
	var find = q('[data-find]'), found = q('[data-found]'), pick = q('[data-pick]'), order = q('[data-sort]');
	var chips = tools ? all(tools, '[data-show]') : [], subs = tools ? all(tools, '[data-sub]') : [], views = tools ? all(tools, '[data-view]') : [];
	var big = products.length > 30, homes = cats.filter(function (c) { return c.dataset.cat !== undefined; }), show = '', sub = '', mine = false, room = 24;
	var by = {
		sold: function (a, b) { return b.sold - a.sold || a.at - b.at; }, made: function (a, b) { return b.made - a.made || a.at - b.at; },
		low: function (a, b) { return a.low - b.low || a.at - b.at; }, high: function (a, b) { return b.low - a.low || a.at - b.at; },
		name: function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }) || a.at - b.at; }
	};
	// New means added in the last 90 days, unless most of the shop is that new (it was just set up).
	var main = products.filter(function (p) { return !p.addon; });
	var best = main.filter(function (p) { return p.sold > 0; }).sort(by.sold), fresh = main.filter(function (p) { return p.made > r.now - 90 * 86400; }).sort(by.made);
	if (!r.tops || best.length < 3) best = [];
	if (!r.tops || fresh.length < 3 || fresh.length > main.length / 2) fresh = [];
	function extra(name) { return box.querySelector('[data-extra="' + name + '"]'); }
	var shown = box.classList.contains('wop-photos') ? 'photos' : 'list';
	// Photos side by side: three, or more on a page with a wide layout.
	function across() { return Math.min(6, Math.max(3, Math.floor((box.offsetWidth + 16) / 206))); }
	function filter() {
		var wide = across();
		box.style.setProperty('--wop-across', wide);
		// The order so far is always a short list, whichever view they browse in.
		box.classList.toggle('wop-photos', shown === 'photos' && !mine);
		box.classList.toggle('wop-mine', mine);
		var words = find ? find.value.toLowerCase().split(/\s+/).filter(Boolean) : [], sort = order ? order.value : '';
		var browsing = big && homes.length > 1 && !show && !words.length && !mine && !sort, parts = [];
		var match = products.filter(function (p) {
			return mine ? p.li.classList.contains('wop-on') : (!show || p.top === show) && (!sub || p.li.dataset.sub === sub) && words.every(function (w) { return p.li.dataset.find.indexOf(w) > -1; });
		});
		if (sort && !mine) match.sort(by[sort]);
		if (sort && !show && !mine) parts.push({ el: extra('flat'), list: match, most: big ? room : Infinity });
		else {
			var used = [];
			if (browsing) [['best', best], ['new', fresh]].forEach(function (x) {
				var list = x[1].filter(function (p) { return used.indexOf(p) < 0; }).slice(0, wide > 3 ? wide : 6);
				if (list.length) parts.push({ el: extra(x[0]), list: list, most: 6, all: x[1].length > list.length ? x[1].length : 0 });
				used = used.concat(list);
			});
			homes.forEach(function (el) {
				var list = match.filter(function (p) { return p.home === el; });
				var left = list.filter(function (p) { return used.indexOf(p) < 0; });
				parts.push({ el: el, list: left, most: !big || mine ? Infinity : browsing ? (box.classList.contains('wop-photos') && box.offsetWidth > 560 ? wide : 4) : room, all: list.length });
			});
		}
		cats.forEach(function (c) { c.hidden = true; });
		products.forEach(function (p) { p.li.hidden = true; });
		parts.forEach(function (part) {
			var ul = part.el.querySelector('.wop-list'), more = part.el.querySelector('[data-all]'), name = part.el.querySelector('h3'), seen = part.list.slice(0, part.most);
			seen.forEach(function (p) { p.li.hidden = false; ul.appendChild(p.li); });
			part.el.hidden = !seen.length;
			more.hidden = browsing ? !(part.all > seen.length) : part.list.length <= seen.length;
			more.textContent = !browsing ? 'Show more (' + (part.list.length - seen.length) + ' left)' : part.el.dataset.extra === 'new' ? 'See everything new' : part.el.dataset.extra ? 'See more bestsellers' : 'See all ' + part.all + (name ? ' in ' + name.textContent : '');
		});
		// Hidden products go back to their own category, so the form always sends every number.
		products.forEach(function (p) { if (p.li.hidden && !p.home.contains(p.li)) p.home.querySelector('.wop-list').appendChild(p.li); });
		if (found) found.textContent = mine ? (match.length ? 'Your order: ' + count(match.length, 'product', 'products') : 'Nothing in your order yet.') : match.length ? count(match.length, 'product', 'products') : 'Nothing matches. Try a shorter word.';
		chips.forEach(function (c) { c.setAttribute('aria-pressed', !mine && c.dataset.show === show ? 'true' : 'false'); });
		if (pick) { pick.value = mine ? '|' : show + '|' + sub; if (pick.selectedIndex < 0) pick.value = show + '|'; }
		var any = 0;
		subs.forEach(function (c) { c.hidden = mine || c.dataset.in !== show; any += c.hidden ? 0 : 1; c.setAttribute('aria-pressed', c.dataset.sub === sub ? 'true' : 'false'); });
		if (subs.length) subs[0].parentNode.hidden = any < 2;
		if (mine) all(box, '.wop-on details').forEach(function (d) { d.open = true; });
		review.textContent = mine ? 'Keep shopping' : 'Review order';
	}
	// Some themes hide sideways overflow on a wrapper, which stops the search and total from staying on screen. "clip" hides it too, without that.
	if (window.CSS && CSS.supports('overflow-x', 'clip')) for (var up = box.parentElement; up && up !== document.body; up = up.parentElement) {
		var over = getComputedStyle(up);
		if (over.overflowX === 'hidden' && (over.overflowY === 'auto' || over.overflowY === 'hidden') && up.scrollHeight <= up.clientHeight + 1) { up.style.overflowX = 'clip'; up.style.overflowY = over.overflowY === 'auto' ? 'visible' : 'clip'; }
	}
	// Themes, cookie notices and WordPress's own bar can pin things to the top or bottom of the screen. Ours go next to them, not under.
	var pins = { top: 0, bottom: 0 }, settle = function () {}, later = 0;
	function pinned(bottom) {
		var used = 0, x = window.innerWidth / 2, high = window.innerHeight;
		for (var tries = 0; tries < 4; tries++) {
			var bar = null;
			document.elementsFromPoint(x, bottom ? high - used - 2 : used + 2).forEach(function (el) {
				for (; el && el !== document.body && !bar; el = el.parentElement) {
					if (box.contains(el) || el.contains(box)) return;
					var how = getComputedStyle(el).position, b = el.getBoundingClientRect();
					if ((how === 'fixed' || how === 'sticky') && b.width > window.innerWidth / 2 && b.height < high * 0.3) bar = b;
				}
			});
			if (!bar) break;
			var next = Math.ceil(bottom ? high - bar.top : bar.bottom);
			if (next <= used || next > high * 0.4) break;
			used = next;
		}
		return used;
	}
	function pin() {
		later = 0;
		if (!document.elementsFromPoint || document.querySelector('dialog[open]')) return;
		var top = pinned(false), bottom = pinned(true);
		if (top !== pins.top || bottom !== pins.bottom) {
			var moved = top !== pins.top;
			pins = { top: top, bottom: bottom };
			box.style.setProperty('--wop-top', top + 'px');
			box.style.setProperty('--wop-bottom', bottom + 'px');
			if (moved) settle();
		}
	}
	function soon() { if (!later) later = setTimeout(pin, 120); }
	['scroll', 'resize', 'load'].forEach(function (on) { window.addEventListener(on, soon, { passive: true }); });
	pin();
	var turned = 0;
	window.addEventListener('resize', function () { clearTimeout(turned); turned = setTimeout(function () { if (+box.style.getPropertyValue('--wop-across') !== across()) filter(); }, 200); });
	function edge() { return pins.top; }
	function top() { var y = (q('[data-mark]') || form).getBoundingClientRect().top - edge() - 8; window.scrollBy(0, y); }
	function go(cat, inside) { show = cat; sub = inside; mine = false; room = 24; filter(); top(); }
	function look(view) {
		shown = view;
		views.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.view === view ? 'true' : 'false'); });
		all(box, '.wop-img').forEach(function (i) { if (i.srcset) i.sizes = view === 'photos' ? '(max-width: 600px) 45vw, 240px' : '96px'; });
	}
	review.addEventListener('click', function () { mine = !mine; filter(); top(); });
	if (tools) {
		tools.hidden = false;
		var most = 0, per = {}, viewed = '';
		subs.forEach(function (c) { per[c.dataset.in] = (per[c.dataset.in] || 0) + 1; most = Math.max(most, per[c.dataset.in]); });
		tools.classList.toggle('wop-few', chips.length < 10 && most < 10);
		// The bar stays on screen, so it needs the page's own background behind it.
		for (var el = box; el; el = el.parentElement) {
			var bg = getComputedStyle(el).backgroundColor;
			if (bg && bg !== 'transparent' && !/, 0\)$/.test(bg)) { box.style.setProperty('--wop-page', bg); break; }
		}
		// Once the category buttons scroll away, the dropdown takes their place in the bar.
		var watch = null;
		settle = function () {
			if (watch) watch.disconnect();
			if (!window.IntersectionObserver) return;
			watch = new IntersectionObserver(function (e) { e = e[e.length - 1]; tools.classList.toggle('wop-stuck', !e.isIntersecting && e.boundingClientRect.top < pins.top + 100); }, { rootMargin: '-' + (pins.top + 1) + 'px 0px 0px 0px' });
			watch.observe(q('[data-mark]'));
		};
		settle();
		find.addEventListener('input', function () { mine = false; show = ''; sub = ''; room = 24; filter(); if (tools.classList.contains('wop-stuck')) top(); });
		find.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
		order.addEventListener('change', function () { mine = false; room = 24; filter(); });
		chips.forEach(function (c) { c.addEventListener('click', function () { find.value = ''; go(c.dataset.show, ''); }); });
		subs.forEach(function (c) { c.addEventListener('click', function () { go(show, sub === c.dataset.sub ? '' : c.dataset.sub); }); });
		if (pick) pick.addEventListener('change', function () { var to = pick.value.split('|'); find.value = ''; go(to[0], to[1]); });
		cats.forEach(function (cat) {
			cat.querySelector('[data-all]').addEventListener('click', function () {
				if (this.textContent.indexOf('See') === 0) {
					if (cat.dataset.extra) { order.value = cat.dataset.extra === 'best' ? 'sold' : 'made'; go('', ''); } else go(cat.dataset.cat, '');
					return;
				}
				var next = all(cat, '.wop-product:not([hidden])').length;
				room += 24; filter();
				var li = all(cat, '.wop-product:not([hidden])')[next], to = li && li.querySelector('[data-zoom]');
				if (to) to.focus({ preventScroll: true });
			});
		});
		try { viewed = localStorage.getItem('wholesale-view') || ''; } catch (e) {}
		look(viewed === 'photos' || viewed === 'list' ? viewed : shown);
		views.forEach(function (b) { b.addEventListener('click', function () { look(b.dataset.view); try { localStorage.setItem('wholesale-view', b.dataset.view); } catch (e) {} filter(); }); });
	}

	// A bigger look at one product: more photos and the description, without leaving the page.
	var card = box.querySelector('[data-box]'), known = {};
	function part(s) { return card.querySelector('[data-' + s + ']'); }
	function photo(p) { var i = part('shot'); i.hidden = !p; if (p) { i.src = p.big; i.alt = p.alt; } }
	function open(p) {
		var id = p.li.dataset.group, small = p.li.querySelector('img.wop-img'), buy = part('buy'), button = document.createElement('button');
		part('title').textContent = p.name;
		part('facts').textContent = all(p.li, '.wop-row:first-child>.wop-name>small').map(function (s) { return s.textContent; }).join('. ');
		part('text').textContent = ''; part('thumbs').textContent = ''; buy.textContent = '';
		photo(small ? { big: small.currentSrc || small.src, alt: '' } : null);
		button.type = 'button'; button.className = 'wop-chip';
		if (p.li.querySelector('details')) {
			button.textContent = 'Choose options'; buy.appendChild(button);
			button.addEventListener('click', function () { card.close(); var d = p.li.querySelector('details'); d.open = true; p.li.scrollIntoView({ block: 'center' }); d.querySelector('input,summary').focus({ preventScroll: true }); });
		} else if (p.inputs[0]) {
			var real = p.inputs[0], say = document.createElement('span'), less = document.createElement('button');
			var tell = function () { var n = parseInt(real.value, 10) || 0; say.textContent = n ? (p.set > 1 ? count(n, 'set', 'sets') : n) + ' in your order' : 'Not in your order yet'; less.hidden = !n; };
			var step = function (by) { real.value = Math.max(0, Math.min(+real.max, (parseInt(real.value, 10) || 0) + by)); real.dispatchEvent(new Event('input', { bubbles: true })); tell(); if (less.hidden) button.focus(); };
			less.type = 'button'; less.className = 'wop-chip'; less.textContent = 'Take one off'; say.setAttribute('role', 'status');
			button.textContent = p.set > 1 ? 'Add a set of ' + p.set : 'Add one';
			button.addEventListener('click', function () { step(1); }); less.addEventListener('click', function () { step(-1); });
			buy.appendChild(button); buy.appendChild(less); buy.appendChild(say); tell();
		}
		card.dataset.id = id; card.showModal();
		function fill(d) {
			if (card.dataset.id !== id) return;
			if (d.photos.length) photo(d.photos[0]);
			part('text').innerHTML = d.text; // Cleaned by the server, the same way WordPress cleans a post.
			if (d.photos.length > 1) d.photos.forEach(function (ph, n) {
				var b = document.createElement('button'), i = document.createElement('img');
				b.type = 'button'; b.setAttribute('aria-label', 'Photo ' + (n + 1)); i.src = ph.small; i.alt = ''; b.appendChild(i);
				b.addEventListener('click', function () { photo(ph); }); part('thumbs').appendChild(b);
			});
		}
		if (known[id]) fill(known[id]);
		else fetch(box.dataset.look + '&id=' + id).then(function (a) { return a.json(); }).then(function (a) { if (a.success) { known[id] = a.data; fill(a.data); } }).catch(function () {});
	}
	if (card && card.showModal) {
		box.classList.add('wop-can-zoom');
		products.forEach(function (p) { p.li.querySelector('[data-zoom]').addEventListener('click', function () { open(p); }); });
		part('shut').addEventListener('click', function () { card.close(); });
		card.addEventListener('click', function (e) { if (e.target === card) card.close(); });
	}

	// An order that isn't checked out yet is kept in this browser, so a refresh or a closed tab doesn't lose it.
	var KEY = 'wholesale-order', inputs = all(form, '.wop-qty input');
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

	// Order again, from My Account: fills in the boxes from a past order, on top of anything already picked, and shows the order.
	var past = JSON.parse(box.dataset.past || 'null');
	function repeat(o) {
		var missing = o.gone.slice(), n = 0;
		Object.keys(o.picks).forEach(function (id) { var i = form.querySelector('[id="wop-sets-' + id + '"]'); if (i) { i.value = Math.min(+i.max, o.picks[id]); n++; } });
		note.textContent = (n ? 'We filled in your order from ' + o.date + ', at today\'s prices. Change anything you like.' : 'Nothing from that order is available right now.') + (n && missing.length ? ' Not available right now: ' + missing.join(', ') + '.' : '');
		note.hidden = false; kept.hidden = true; mine = n > 0;
		update(); save(); filter(); note.scrollIntoView({ block: 'center' });
	}
	if (past) repeat(past);
	if (/[?&]wop_again=/.test(location.search)) history.replaceState(null, '', location.pathname + location.search.replace(/([?&])wop_again=\d+&?/, '$1').replace(/[?&]$/, ''));
});
