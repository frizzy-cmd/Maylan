// homepage textbox
// for index-dont-use.html
// needs oneshot-font20.js loaded first
(function () {
	var cvs = document.getElementById('hbCanvas');
	if (!cvs || typeof OS_FONT20 === 'undefined') return;
	var ctx = cvs.getContext('2d');

	var FACES = 'static/graphicsindex/Faces/';
	var BORDER = '#ff921e';
	var BG = '#180c1e';
	var MAXCH = 46; // face sits at x=497 so ~46 glyphs fit i think
	var imgs = {};
	var cur = { face: '', lines: [], shown: 0, total: 0 };
	var timer = null;
	var blink = null;
	var arrowOn = false;

	function hexRgb(h) {
		var v = parseInt(h.slice(1), 16);
		return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
	}

	function shiftCol(hex, dr, dg, db) {
		var c = hexRgb(hex);
		var r = Math.min(255, Math.max(0, c[0] + dr));
		var g = Math.min(255, Math.max(0, c[1] + dg));
		var b = Math.min(255, Math.max(0, c[2] + db));
		return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
	}

	function border(c, arrow) {
		c.fillStyle = BORDER;

		c.fillRect(6, 2, 596, 2);
		c.fillRect(2, 6, 2, 116);
		c.fillRect(4, 4, 2, 2);
		c.fillRect(4, 122, 2, 2);
		c.fillRect(6, 124, 596, 2);
		c.fillRect(602, 4, 2, 2);
		c.fillRect(604, 6, 2, 116);
		c.fillRect(602, 122, 2, 2);

		c.fillRect(8, 6, 592, 2);
		c.fillRect(6, 8, 2, 112);
		c.fillRect(8, 8, 2, 2);
		c.fillRect(8, 118, 2, 2);
		c.fillRect(8, 120, 592, 2);
		c.fillRect(598, 8, 2, 2);
		c.fillRect(600, 8, 2, 112);
		c.fillRect(598, 118, 2, 2);

		if (arrow) {
			c.fillRect(307, 117, 1, 1);
			c.fillRect(306, 118, 1, 1);
			c.fillRect(305, 119, 1, 1);

			c.fillStyle = shiftCol(BORDER, 0, 23, 4);
			c.fillRect(299, 117, 8, 1);
			c.fillRect(300, 118, 1, 1);
			c.fillRect(301, 119, 1, 1);
		}

		c.fillStyle = shiftCol(BORDER, -76, -67, -4);
		c.fillRect(4, 0, 600, 2);
		c.fillRect(0, 4, 2, 120);
		c.fillRect(2, 2, 4, 2);
		c.fillRect(2, 4, 2, 2);
		c.fillRect(2, 122, 2, 4);
		c.fillRect(4, 124, 2, 2);
		c.fillRect(4, 126, 600, 2);
		c.fillRect(602, 2, 4, 2);
		c.fillRect(604, 4, 2, 2);
		c.fillRect(606, 4, 2, 120);
		c.fillRect(604, 122, 2, 4);
		c.fillRect(602, 124, 2, 2);

		c.fillStyle = shiftCol(BORDER, 0, 76, 11);
		c.fillRect(6, 4, 596, 2);
		c.fillRect(4, 6, 2, 116);
		c.fillRect(6, 6, 2, 2);
		c.fillRect(6, 120, 2, 2);
		c.fillRect(6, 122, 596, 2);
		c.fillRect(600, 6, 2, 2);
		c.fillRect(602, 6, 2, 116);
		c.fillRect(600, 120, 2, 2);

		if (arrow) {
			c.fillRect(302, 117, 3, 1);
			c.fillRect(301, 118, 1, 1);
			c.fillRect(302, 119, 1, 1);
			c.fillRect(303, 120, 1, 1);
			c.fillRect(304, 119, 1, 1);
			c.fillRect(305, 118, 1, 1);

			c.fillStyle = '#000';
			c.fillRect(308, 117, 2, 1);
			c.fillRect(307, 118, 2, 1);
			c.fillRect(306, 119, 2, 1);
			c.fillRect(305, 120, 2, 1);
			c.fillRect(304, 121, 2, 1);
			c.fillRect(304, 122, 1, 1);

			c.fillStyle = '#fff';
			c.fillRect(302, 118, 3, 1);
			c.fillRect(303, 119, 1, 1);
		}
	}

	// OT1C RM
	function text(lns, left) {
		ctx.fillStyle = '#ffffff';
		for (var i = 0; i < lns.length && left > 0; i++) {
			var pen = 20;
			var base = 34 + 24 * i;
			var chars = Array.from(lns[i]);
			for (var j = 0; j < chars.length && left > 0; j++, left--) {
				var g = OS_FONT20[chars[j].codePointAt(0)];
				if (!g) { pen += 10; continue; }
				var rows = g[4] ? g[4].split(',') : [];
				for (var r = 0; r < rows.length; r++) {
					var bits = parseInt(rows[r], 16);
					for (var c = 0; c < g[2]; c++) {
						if (bits & (1 << (g[2] - 1 - c))) ctx.fillRect(pen + g[0] + c, base + g[1] + r, 1, 1);
					}
				}
				pen += g[5];
			}
		}
	}

	function draw() {
		ctx.imageSmoothingEnabled = false;
		ctx.clearRect(0, 0, cvs.width, cvs.height);
		ctx.fillStyle = BG + 'e6';
		ctx.fillRect(5, 5, 595, 118);

		var im = imgs[cur.face];
		if (im && im.complete && im.naturalWidth) ctx.drawImage(im, 497, 17, 96, 96);

		var done = cur.shown >= cur.total;
		border(ctx, done && arrowOn);
		text(cur.lines, cur.shown);
	}

	function wrap(str) {
		var out = [];
		str.split('\n').forEach(function (para) {
			var line = '';
			para.split(' ').forEach(function (w) {
				if (line && (line + ' ' + w).length > MAXCH) { out.push(line); line = w; }
				else line = line ? line + ' ' + w : w;
			});
			out.push(line);
		});
		return out.slice(0, 4);
	}

	function say(face, str) {
		var key = face || 'niko.png';
		if (!imgs[key]) {
			var im = new Image();
			im.onload = draw;
			im.src = FACES + key;
			imgs[key] = im;
		}
		cur.face = key;
		cur.lines = wrap(str);
		cur.total = cur.lines.join('').length;
		cur.shown = 0;
		arrowOn = true;

		clearInterval(timer);
		var reduced = window.oneshotReducedMotion || document.body.classList.contains('access-reduced-motion');
		if (reduced) { cur.shown = cur.total; draw(); return; }
		draw();
		timer = setInterval(function () {
			cur.shown++;
			draw();
			if (cur.shown >= cur.total) clearInterval(timer);
		}, 24);
	}

	blink = setInterval(function () {
		if (cur.shown >= cur.total) { arrowOn = !arrowOn; draw(); }
	}, 500);

	var els = document.querySelectorAll('[data-say]');
	for (var n = 0; n < els.length; n++) {
		(function (el) {
			function go() { say(el.getAttribute('data-face'), el.getAttribute('data-say')); }
			el.addEventListener('mouseenter', go);
			el.addEventListener('focus', go);
		})(els[n]);
	}

	var gos = document.querySelectorAll('[data-go]');
	for (var k = 0; k < gos.length; k++) {
		(function (b) {
			b.addEventListener('click', function () {
				var t = b.getAttribute('data-go');
				if (t.indexOf('.html') > -1) { location.href = t; return; }
				var el = document.getElementById(t);
				if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
			});
		})(gos[k]);
	}

	cvs.addEventListener('click', function () {
		cur.shown = cur.total;
		clearInterval(timer);
		draw();
	});

	say(cvs.getAttribute('data-face'), cvs.getAttribute('data-say'));
})();

// this is very fucking crappy.
// TODO: rewrite this shit and make it better.