/*
 * Copyright 2026 Maylan
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// typing playback + cards editor for textbox-typing.html
// drawing lives in textbox-core.js
(function () {
	var cvs = document.getElementById('tt-canvas');
	if (!cvs || typeof TBCore === 'undefined' || typeof OS_FONT20 === 'undefined') return;
	var ctx = cvs.getContext('2d');

	var list = document.getElementById('tt-cards');
	var addBtn = document.getElementById('tt-add');
	var advSel = document.getElementById('tt-adv');
	var delayIn = document.getElementById('tt-autodelay');
	var fpcIn = document.getElementById('tt-fpc');
	var bobPxIn = document.getElementById('tt-bobpx');
	var bobFrIn = document.getElementById('tt-bobfr');
	var baseIn = document.getElementById('tt-bobbase');
	var dirSel = document.getElementById('tt-bobdir');
	var sizeSel = document.getElementById('tt-arrsize');
	var muteBox = document.getElementById('tt-mute');
	var volIn = document.getElementById('tt-vol');
	var everyIn = document.getElementById('tt-every');
	var spaceBox = document.getElementById('tt-spaces');
	var playBtn = document.getElementById('tt-play');
	var skipBtn = document.getElementById('tt-skip');
	var dbg = document.getElementById('tt-debug');
	var wrap = document.getElementById('tt-wrap');
	var jsonBox = document.getElementById('tt-json');
	var jsonMsg = document.getElementById('tt-json-msg');

	var TICK_MS = 1000 / 60; // 60 ticks/sec
	var DEF_FPC = 1; // frames per char
	var COL = { textColor: '#ffffff', bgColor: '#180c1e', bgAlpha: 'cc', borderColor: '#ff921e' };
	var SAVE_KEY = 'tt_script_v2';

	// what you see on first load
	// also what Reset brings back
	var DEFAULTS = [
		{ ch: 'Rue', expr: 'rue_talk', text: "Here's a simple guide on pauses and face\nchanges.\n@wait1s(Press space to proceed, or scroll down for\nsettings)", fpc: null },
		{ ch: 'Rue', expr: 'rue_talk', text: "This is a normal text. @wait500msPutting this tag, waits\nfor 500ms before proceeding to the next text.", fpc: null },
		{ ch: 'Rue', expr: 'rue_talk', text: "Same as the other one.\n\nThis is a normal text. @wait1sPutting this tag, waits\nfor 1s before proceeding to the next text.", fpc: null },
		{ ch: 'Rue', expr: 'rue_smile', text: "This is a @face:nikoface change. I'm Niko now!\n@wait1sAnd now, @wait500ms@face:cedric_talkI'm Cedric!", fpc: null },
		{ ch: 'Rue', expr: 'rue_oh', text: "Usually, face changes are for changing\nexpressions, not for changing entire faces.\n\nBut everyone has their own use case.", fpc: null },
		{ ch: 'Rue', expr: 'rue', text: "I'm normal Rue! @wait700ms@face:rue_darkNow I'm dark Rue!\n@wait700ms@face:rue_sadNow I'm sad Rue! :(", fpc: null },
		{ ch: 'Proto', expr: 'proto1c', text: "[Wrapping your text with these brackets like\nthis will give you the robot version of the \ntext sound effect.]", fpc: null }
	];

	var boxes = [];
	var nextId = 1;
	var recording = null; // set while the exporters run the script offline
	var faces = {};
	var st = {
		mode: 'idle', idx: 0, expr: '', lines: [], total: 0, shown: 0, ticks: 0, doneAt: 0,
		acc: 0, last: 0, t0: 0, raf: 0, key: '', hold: 0, cool: 0, pauses: {}, faces: {}, fpc: 1
	};

	function num(el, def, min, max) {
		var v = parseInt(el.value, 10);
		if (isNaN(v)) return def;
		return Math.max(min, Math.min(max, v));
	}

	function fpc() { return st.fpc; }

	function getFace(name) {
		name = name !== undefined ? name : st.expr;
		if (!name || name === 'none') return null;
		if (!faces[name]) {
			var im = new Image();
			im.onload = function () { st.key = ''; render(); };
			im.src = 'static/graphicsindex/Faces/' + name + '.png';
			faces[name] = im;
		}
		var f = faces[name];
		return (f.complete && f.naturalWidth) ? f : null;
	}

	// sound. web audio so quick typing can overlap, browser wants a click first
	// Sound
	// web audio so quick typing can overlap
	// and browser want click first
	var ac = null;
	var bufs = {};
	var types = []; // per char | n = normal r = robot
	var spaces = [];

	function loadSnd(name, file) {
		fetch(file).then(function (r) { return r.arrayBuffer(); })
			.then(function (ab) { return ac.decodeAudioData(ab); })
			.then(function (b) { bufs[name] = b; })
			.catch(function () { });
	}

	function initAudio() {
		if (!ac) {
			var AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			ac = new AC();
			loadSnd('n', 'static/audioindex/se/text.wav');
			loadSnd('r', 'static/audioindex/se/text_robot.wav');
		}
		if (ac.state === 'suspended') ac.resume();
	}

	function chirp(i) {
		if (muteBox.checked) return;
		if (!recording && (!ac || ac.state !== 'running' || !bufs[types[i]])) return;
		if (spaces[i] && !spaceBox.checked) return;
		if (i % num(everyIn, 5, 1, 10) !== 0) return;
		if (recording) {
			// offline run... just note when it would have played
			recording.events.push({ tick: recording.tick, kind: types[i], vol: num(volIn, 70, 0, 100) / 100 });
			return;
		}
		var src = ac.createBufferSource();
		var gain = ac.createGain();
		src.buffer = bufs[types[i]];
		gain.gain.value = num(volIn, 70, 0, 100) / 100;
		src.connect(gain);
		gain.connect(ac.destination);
		src.start();
	}

	// loads one box into the engine :) (text pauses sound types and speed)
	function prep(b) {
		b.text = TBCore.clamp(b.text);
		var parsed = TBCore.parse(b.text);
		st.expr = b.expr;
		st.lines = parsed.text.split('\n');
		st.pauses = parsed.pauses;
		st.faces = parsed.faces;
		for (var f in st.faces) getFace(st.faces[f]); // preload so it doesnt blink in
		st.fpc = b.fpc || num(fpcIn, DEF_FPC, 1, 60);
		var n = 0;
		types = [];
		spaces = [];
		var inBr = false; // [like this] can run over line breaks
		for (var i = 0; i < st.lines.length; i++) {
			var cs = Array.from(st.lines[i]);
			for (var j = 0; j < cs.length; j++) {
				if (cs[j] === '[') inBr = true;
				types.push(inBr ? 'r' : 'n');
				spaces.push(cs[j] === ' ');
				if (cs[j] === ']') inBr = false;
			}
			n += cs.length;
		}
		st.total = n;
	}

	function arrowDy() {
		if (st.shown < st.total) return null; // no arrow while typing
		var k = st.ticks - st.doneAt;
		var every = num(bobFrIn, 6, 1, 120);
		var amp = num(bobPxIn, 3, 0, 8);
		if (!amp) return num(baseIn, 3, -8, 8);
		var s = Math.floor(k / every) % (amp * 2);
		// 1px per step up
		// then back down
		var off = s <= amp ? s : amp * 2 - s;
		return num(baseIn, 3, -8, 8) + (dirSel.value === 'up' ? -off : off);
	}

	function render() {
		var dy = arrowDy();
		var face = getFace();
		var key = st.idx + ':' + st.shown + ':' + dy + ':' + (face ? 1 : 0) + ':' + st.expr + ':' + sizeSel.value + ':' + st.lines.join('|');
		if (key === st.key) return;
		st.key = key;
		TBCore.draw(ctx, {
			face: face, lines: st.lines, limit: st.shown,
			textColor: COL.textColor, bgColor: COL.bgColor, bgAlpha: COL.bgAlpha, borderColor: COL.borderColor,
			arrow: dy !== null, arrowDy: dy || 0, arrowSmall: sizeSel.value === 'small'
		});
	}

	function showDebug() {
		if (dbg.hidden) return;
		var ms = Math.round(st.ticks * TICK_MS);
		var cps = ms ? (st.shown / (ms / 1000)) : 0;
		dbg.textContent = 'box ' + (st.idx + 1) + '/' + boxes.length + ' | tick ' + st.ticks + ' | ' + st.shown + '/' + st.total + ' chars | ' +
			ms + 'ms (virt) | ' + (st.mode === 'typing' ? Math.round(performance.now() - st.t0) : '-') + 'ms (real) | ' +
			cps.toFixed(1) + ' cps | ' + fpc() + ' frames/char';
	}

	// ms to ticks
	// rounds up so even 1ms waits one tick
	function holdTicks(ms) {
		return ms ? Math.ceil(ms / TICK_MS) : 0;
	}

	// face to show once N chars are typed
	// @face tags change it as it goes
	function faceAt(n, base) {
		var out = base;
		var best = -1;
		for (var k in st.faces) {
			var p = parseInt(k, 10);
			if (p < n && p > best) {
				best = p;
				out = st.faces[k];
			}
		}
		return out;
	}

	function advance() {
		if (st.idx < boxes.length - 1) begin(st.idx + 1);
	}

	function step() {
		st.ticks++;
		if (st.shown < st.total) {
			if (st.hold > 0) {
				st.hold--;
			} else if (st.cool > 0) {
				st.cool--;
			} else {
				// swap right as the char after the tag starts 
				// so it lands after any @wait
				if (st.faces[st.shown]) st.expr = st.faces[st.shown];
				st.shown++;
				chirp(st.shown - 1);
				st.cool = fpc() - 1;
				st.hold = holdTicks(st.pauses[st.shown]);

			}
			if (st.shown >= st.total) st.doneAt = st.ticks;
		} else if ((advSel.value === 'auto' || recording) && st.doneAt >= 0 && st.idx < boxes.length - 1 &&
			(st.ticks - st.doneAt) * TICK_MS >= num(delayIn, 1000, 0, 20000)) {
			advance();
		}
	}

	function loop(now) {
		var dt = now - st.last;
		st.last = now;
		if (dt > 250) dt = 250; // tab was in the background
		st.acc += dt;
		while (st.acc >= TICK_MS) {
			st.acc -= TICK_MS;
			step();
		}
		render();
		showDebug();
		st.raf = requestAnimationFrame(loop);
	}

	function stop() {
		cancelAnimationFrame(st.raf);
		st.mode = 'idle';
	}

	// static view of one box = whole text + arrow at rest
	function showAll(i) {
		stop();
		if (i === undefined) i = st.idx;
		st.idx = i;
		prep(boxes[i]);
		markSel(i);
		st.shown = st.total;
		st.ticks = 0;
		st.doneAt = 0;
		st.hold = 0;
		st.cool = 0;
		st.key = '';
		render();
		dbg.textContent = 'Idle. hit play';
	}

	// starts typing box i
	// loop keeps running
	function begin(i) {
		st.idx = i;
		prep(boxes[i]);
		markSel(i);
		st.shown = 0;
		st.ticks = 0;
		st.doneAt = st.total ? -1 : 0;
		st.acc = 0;
		st.key = '';
		st.hold = holdTicks(st.pauses[0]); // @wait right at the start
		if (st.faces[0]) st.expr = st.faces[0];
		st.cool = 0;
		st.mode = 'typing';
		st.t0 = performance.now();
		// inc.
		var reduced = window.oneshotReducedMotion || document.body.classList.contains('access-reduced-motion');
		if (reduced && !recording) {
			st.expr = faceAt(st.total, boxes[i].expr);
			st.shown = st.total;
			st.doneAt = 0;
			st.hold = 0;
		}
	}

	// runs the whole dialog with no real time and no audio, gives back what every tick looked like
	// the exporters use this so the file matches the preview
	// always auto advances
	function record(opts) {
		var keep = st.idx;
		var endTicks = Math.ceil((opts.endHold || 0) / TICK_MS);
		var frames = [];
		var lastKey = '';
		var gt = 0;
		stop();
		recording = { events: [], tick: 0 };

		function grab() {
			var dy = arrowDy();
			var key = st.idx + ':' + st.shown + ':' + st.expr + ':' + dy;
			if (key === lastKey) return;
			lastKey = key;
			frames.push({ tick: gt, idx: st.idx, lines: st.lines, limit: st.shown, expr: st.expr, dy: dy });
		}

		begin(0);
		grab();
		while (gt < 60 * 600) { // 10 min cap so a bad dialogue cant loop forever
			gt++;
			recording.tick = gt;
			step();
			grab();
			if (st.idx === boxes.length - 1 && st.shown >= st.total && st.doneAt >= 0 &&
				st.ticks - st.doneAt >= endTicks) break;
		}

		var out = { frames: frames, events: recording.events, totalTicks: gt + 1, tickMs: TICK_MS };
		recording = null;
		showAll(keep);
		return out;
	}

	function play(from) {
		stop();
		initAudio();
		begin(from || 0);
		st.last = performance.now();
		st.raf = requestAnimationFrame(loop);
	}

	// click / key: finish the line or go to the next box if its done
	function skip() {
		if (st.mode !== 'typing') return;
		if (st.shown < st.total) {
			st.shown = st.total;
			st.doneAt = st.ticks;
			st.expr = faceAt(st.total, boxes[st.idx].expr);
			st.hold = 0;
		} else {
			advance();
		}
	}

	// keep pixels even 
	// snap the displayed width to a whole multiple of 608
	function fit() {
		var avail = wrap.clientWidth;
		var n = Math.floor(avail / TBCore.W);
		cvs.style.width = n >= 1 ? (TBCore.W * n) + 'px' : '100%';
	}

	// --- CARDS ---
	// i feel like claude typing that comment
	function fillCh(sel, cur) {
		sel.innerHTML = '';
		var noneOp = document.createElement('option');
		noneOp.value = 'none';
		noneOp.textContent = '(No face)';
		sel.appendChild(noneOp);

		for (var k in TB_EXPRESSIONS) {
			var op = document.createElement('option');
			op.value = k;
			op.textContent = k;
			sel.appendChild(op);
		}
		sel.value = cur || 'none';
	}

	function fillExpr(sel, ch, cur) {
		sel.innerHTML = '';
		if (!ch || ch === 'none') {
			var op0 = document.createElement('option');
			op0.value = 'none';
			op0.textContent = '-';
			sel.appendChild(op0);
			sel.value = 'none';
			sel.disabled = true;
			return;
		}
		sel.disabled = false;
		var arr = TB_EXPRESSIONS[ch] || [];
		for (var i = 0; i < arr.length; i++) {
			var op = document.createElement('option');
			op.value = arr[i];
			op.textContent = arr[i];
			sel.appendChild(op);
		}
		sel.value = cur;
	}

	// dropdown that drops an @face tag into the text
	function fillFacePick(sel) {
		var first = document.createElement('option');
		first.value = '';
		first.textContent = '+ Face change...';
		sel.appendChild(first);

		var noFace = document.createElement('option');
		noFace.value = 'none';
		noFace.textContent = 'No face (@face:none)';
		sel.appendChild(noFace);

		for (var c in TB_EXPRESSIONS) {
			var g = document.createElement('optgroup');
			g.label = c;
			TB_EXPRESSIONS[c].forEach(function (x) {
				var op = document.createElement('option');
				op.value = x;
				op.textContent = x;
				g.appendChild(op);
			});
			sel.appendChild(g);
		}
	}

	function insertTag(card, s) {
		var ta = card.querySelector('textarea');
		var p = ta.selectionStart;
		ta.value = ta.value.slice(0, p) + s + ta.value.slice(ta.selectionEnd);
		ta.focus();
		ta.setSelectionRange(p + s.length, p + s.length);
		ta.dispatchEvent(new Event('input', { bubbles: true }));
	}

	function thumb(card, b) {
		var img = card.querySelector('.tt-thumb');
		if (!b.expr || b.expr === 'none') {
			img.removeAttribute('src');
			img.style.visibility = 'hidden';
		} else {
			img.style.visibility = '';
			img.src = 'static/graphicsindex/Faces/' + b.expr + '.png';
		}
	}

	function cardEl(b, i) {
		var d = document.createElement('div');
		d.className = 'tt-card';
		d.setAttribute('data-i', i);
		d.innerHTML =
			'<div class="tt-card-head"><b>Textbox ' + (i + 1) + ' / ' + boxes.length + '</b><span>' +
			'<button type="button" class="btn" data-act="play">[ Play from here ]</button>' +
			'<button type="button" class="btn" data-act="up">[ Up ]</button>' +
			'<button type="button" class="btn" data-act="down">[ Down ]</button>' +
			'<button type="button" class="btn" data-act="del">[ Delete ]</button></span></div>' +
			'<div class="tt-card-body"><img class="tt-thumb" alt="">' +
			'<div class="tt-card-fields"><div class="tt-pick"><select data-f="ch"></select><select data-f="expr"></select></div>' +
			'<textarea data-f="text" rows="3"></textarea>' +
			'<div class="tt-card-row"><button type="button" class="btn" data-act="pause">[ + Pause ]</button>' +
			'<select data-f="facepick"></select>' +
			'<label>Frames/char <input type="number" data-f="fpc" min="1" max="60" placeholder="default"></label></div></div></div>';
		fillCh(d.querySelector('[data-f="ch"]'), b.ch);
		fillExpr(d.querySelector('[data-f="expr"]'), b.ch, b.expr);
		fillFacePick(d.querySelector('[data-f="facepick"]'));
		d.querySelector('textarea').value = b.text;
		d.querySelector('[data-f="fpc"]').value = b.fpc || '';
		thumb(d, b);
		return d;
	}

	function buildCards() {
		list.innerHTML = '';
		boxes.forEach(function (b, i) { list.appendChild(cardEl(b, i)); });
		markSel(st.idx);
	}

	function markSel(i) {
		var cs = list.children;
		for (var k = 0; k < cs.length; k++) {
			cs[k].classList.toggle('sel', k === i);
		}
	}

	function save() {
		try {
			localStorage.setItem(SAVE_KEY, JSON.stringify({ boxes: boxes }));
		} catch (e) { }
	}

	function clean(data) {
		var arr = Array.isArray(data) ? data : (data && data.boxes);
		if (!Array.isArray(arr) || !arr.length) return null;
		var id = 1;
		return arr.slice(0, 50).map(function (o) {
			o = o || {};
			var isNone = o.ch === 'none' || o.expr === 'none';
			var ch = isNone ? 'none' : (TB_EXPRESSIONS[o.ch] ? o.ch : 'Niko');
			var exprs = TB_EXPRESSIONS[ch] || [];
			var fp = parseInt(o.fpc, 10);
			return {
				id: id++,
				ch: ch,
				expr: isNone ? 'none' : (exprs.indexOf(o.expr) > -1 ? o.expr : exprs[0]),
				text: typeof o.text === 'string' ? o.text : '',
				fpc: isNaN(fp) ? null : Math.max(1, Math.min(60, fp))
			};
		});
	}

	function swap(a, b) {
		var t = boxes[a];
		boxes[a] = boxes[b];
		boxes[b] = t;
	}

	list.addEventListener('click', function (e) {
		var btn = e.target.closest('[data-act]');
		if (!btn) return;
		var card = btn.closest('.tt-card');
		var i = +card.getAttribute('data-i');
		var act = btn.getAttribute('data-act');

		if (act === 'play') {
			play(i);
			return;
		}
		if (act === 'pause') {
			var ta = card.querySelector('textarea');
			var p = ta.selectionStart;
			ta.value = ta.value.slice(0, p) + '@wait500ms' + ta.value.slice(ta.selectionEnd);
			ta.focus();
			ta.setSelectionRange(p + 10, p + 10);
			ta.dispatchEvent(new Event('input', { bubbles: true }));
			return;
		}

		var to = i;
		if (act === 'up' && i > 0) { swap(i, i - 1); to = i - 1; }
		else if (act === 'down' && i < boxes.length - 1) { swap(i, i + 1); to = i + 1; }
		else if (act === 'del' && boxes.length > 1) { boxes.splice(i, 1); to = Math.min(i, boxes.length - 1); }
		else return;

		stop();
		buildCards();
		showAll(to);
		save();
	});

	list.addEventListener('input', function (e) {
		var f = e.target.getAttribute('data-f');
		if (f !== 'text' && f !== 'fpc') return;
		var i = +e.target.closest('.tt-card').getAttribute('data-i');
		var b = boxes[i];
		if (f === 'text') {
			var c = TBCore.clamp(e.target.value);
			if (c !== e.target.value) e.target.value = c;
			b.text = c;
		} else {
			var v = parseInt(e.target.value, 10);
			b.fpc = isNaN(v) ? null : Math.max(1, Math.min(60, v));
		}
		showAll(i);
		save();
	});

	list.addEventListener('change', function (e) {
		var f = e.target.getAttribute('data-f');
		if (f === 'facepick') {
			if (e.target.value) insertTag(e.target.closest('.tt-card'), '@face:' + e.target.value);
			e.target.value = '';
			return;
		}
		if (f !== 'ch' && f !== 'expr') return;
		var card = e.target.closest('.tt-card');
		var i = +card.getAttribute('data-i');
		var b = boxes[i];
		if (f === 'ch') {
			b.ch = e.target.value;
			b.expr = b.ch === 'none' ? 'none' : TB_EXPRESSIONS[b.ch][0];
			fillExpr(card.querySelector('[data-f="expr"]'), b.ch, b.expr);
		} else {
			b.expr = e.target.value;
		}
		thumb(card, b);
		showAll(i);
		save();
	});

	list.addEventListener('focusin', function (e) {
		var card = e.target.closest('.tt-card');
		if (!card || st.mode === 'typing') return;
		var i = +card.getAttribute('data-i');
		if (i !== st.idx) showAll(i);
	});

	addBtn.addEventListener('click', function () {
		boxes.push({ id: nextId++, ch: 'Niko', expr: 'niko', text: 'New textbox', fpc: null });
		stop();
		buildCards();
		showAll(boxes.length - 1);
		save();
	});

	document.getElementById('tt-json-copy').addEventListener('click', function () {
		jsonBox.value = JSON.stringify({ v: 1, boxes: boxes }, null, 2);
		jsonMsg.textContent = 'OK. JSON is in the box';
		if (navigator.clipboard) navigator.clipboard.writeText(jsonBox.value).then(function () {
			jsonMsg.textContent = 'Copied!';
		}).catch(function () { });
	});

	document.getElementById('tt-json-load').addEventListener('click', function () {
		var got = null;
		try { got = clean(JSON.parse(jsonBox.value)); } catch (e) { }
		if (!got) { jsonMsg.textContent = 'Invalid JSON!'; return; }
		boxes = got;
		nextId = boxes.length + 1;
		stop();
		buildCards();
		showAll(0);
		save();
		jsonMsg.textContent = 'Loaded ' + boxes.length + ' textbox(es)';
	});

	function msg(t) {
		document.getElementById('tt-msg').textContent = t;
	}

	function copyBox() {
		var oc = document.createElement('canvas');
		oc.width = TBCore.W;
		oc.height = TBCore.H;
		TBCore.draw(oc.getContext('2d'), {
			face: getFace(), lines: st.lines, limit: st.total,
			textColor: COL.textColor, bgColor: COL.bgColor, bgAlpha: COL.bgAlpha, borderColor: COL.borderColor,
			arrow: true, arrowDy: num(baseIn, 3, -8, 8), arrowSmall: sizeSel.value === 'small'
		});
		if (!oc.toBlob || typeof ClipboardItem === 'undefined' || !navigator.clipboard) {
			msg('This browser cant copy images..');
			return;
		}
		oc.toBlob(function (blob) {
			TBCore.tagPng(blob).then(function (tagged) {
				return navigator.clipboard.write([new ClipboardItem({ 'image/png': tagged })]);
			}).then(function () {
				msg('Copied the textbox!');
			}).catch(function () {
				msg('Copy failed, the browser said no :(');
			});
		}, 'image/png');
	}

	function replaceAll(arr) {
		boxes = arr;
		nextId = boxes.length + 1;
		stop();
		buildCards();
		showAll(0);
		save();
	}

	document.getElementById('tt-copy').addEventListener('click', copyBox);

	document.getElementById('tt-clear').addEventListener('click', function () {
		if (!confirm('Clear all textboxes?')) return;
		replaceAll([{ id: 1, ch: 'Niko', expr: 'niko', text: '', fpc: null }]);
	});

	document.getElementById('tt-reset').addEventListener('click', function () {
		if (!confirm('Replace your textboxes with the default demo?')) return;
		replaceAll(clean(DEFAULTS));
	});

	// --- STARTUP ---
	var saved = null;
	try { saved = clean(JSON.parse(localStorage.getItem(SAVE_KEY))); } catch (e) { }
	boxes = saved || clean(DEFAULTS);
	// (the first-load demo lives in DEFAULTS now)

	nextId = boxes.length + 1;

	// the exporters (textbox-export*.js) talk to the engine through this
	window.TBTyping = {
		record: record,
		count: function () { return boxes.length; },
		style: function () {
			return {
				textColor: COL.textColor, bgColor: COL.bgColor, bgAlpha: COL.bgAlpha,
				borderColor: COL.borderColor, arrowSmall: sizeSel.value === 'small'
			};
		}
	};

	playBtn.addEventListener('click', function () { play(0); });
	skipBtn.addEventListener('click', skip);
	cvs.addEventListener('click', skip);
	document.addEventListener('pointerdown', initAudio);
	document.addEventListener('keydown', initAudio);
	document.addEventListener('keydown', function (e) {
		if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
		if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey) {
			dbg.hidden = !dbg.hidden;
			showDebug();
		}
		if ((e.key === ' ' || e.key === 'Enter') && st.mode === 'typing') {
			e.preventDefault();
			skip();
		}
	});
	[bobPxIn, bobFrIn, baseIn, dirSel, sizeSel].forEach(function (el) {
		el.addEventListener('input', function () { st.key = ''; render(); });
	});
	window.addEventListener('resize', fit);

	buildCards();
	dbg.hidden = true; // press d to show it
	fit();
	showAll(0);
	play(0);
})();
