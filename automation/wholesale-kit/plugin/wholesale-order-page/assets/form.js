/* Plus and minus buttons and the running total. The server checks every number again. */
document.querySelectorAll('.wop').forEach(function (box) {
	if (box.dataset.on) return;
	box.dataset.on = '1';
	var r = JSON.parse(box.dataset.rules), out = box.querySelector('[data-total]'), inputs = box.querySelectorAll('.wop-qty input');
	function money(n) {
		var whole = Math.abs(n - Math.round(n)) < 0.005, p = n.toFixed(whole ? 0 : r.decimals).split('.');
		p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, r.comma);
		return r.format.replace(/&nbsp;/g, '\u00a0').replace('%1$s', r.symbol).replace('%2$s', p.join(r.point));
	}
	function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
	function update() {
		var sets = 0, pieces = 0, extra = 0, total = 0;
		inputs.forEach(function (i) {
			var n = Math.max(0, parseInt(i.value, 10) || 0), qty = n * i.dataset.set;
			if (i.dataset.addon) extra += n; else { sets += n; pieces += qty; }
			total += qty * i.dataset.price;
		});
		total = Math.round(total * 100) / 100;
		var parts = [count(sets, 'set', 'sets'), count(pieces, r.piece, r.pieces)];
		if (extra) parts.push(count(extra, 'add-on set', 'add-on sets'));
		parts.push(money(total) + (total ? ' + shipping' : ''));
		if (sets < r.minSets) parts.push('the minimum is ' + count(r.minSets, 'set', 'sets'));
		else if (total < r.minTotal) parts.push('the minimum is ' + money(r.minTotal));
		out.textContent = parts.join(' · ');
	}
	box.querySelectorAll('.wop-step').forEach(function (b) {
		b.addEventListener('click', function () {
			var i = b.parentNode.querySelector('input');
			i.value = Math.max(0, Math.min(+i.max, (parseInt(i.value, 10) || 0) + +b.dataset.step));
			update();
		});
	});
	inputs.forEach(function (i) { i.addEventListener('input', update); });
	update();
});
