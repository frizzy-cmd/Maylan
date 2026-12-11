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

// this is like the export glue for textbox-typing.html
// it records the dialogues (TBTyping.record) builds a "j*b" and hands it to whichever encoder is picked
// encoders live in their own files and call TBExport.register(id, enc). load them AFTER this file

// enc = { label, ext, good: [..], bad: [..], opts: ['loop','sound','bg'], defaultScale, encode(job) -> Promise<Blob> }
// job = { frames: [{ startMs, ms }], totalMs, sounds: [{ ms, kind, vol }], w, h, scale,
//         loop, sound, bg, render(i) -> canvas, progress(frac, text) }
var TBExport = (function () {
	var encs = {};
	var order = [];
	var MAX_FRAMES = 8000;
	var MAX_BOXES = 25;

	function register(id, enc) {
		enc.id = id;
		encs[id] = enc;
		order.push(id);
	}

	function wait() {
		return new Promise(function (ok) { setTimeout(ok, 0); });
	}

	function loadImg(name) {
		return new Promise(function (ok) {
			var im = new Image();
			im.onload = function () { ok(im); };
			im.onerror = function () { ok(null); };
			im.src = 'static/graphicsindex/Faces/' + name + '.png';
		});
	}

	function mkJob(rec, faces, o) {
		var sc = o.scale;
		var fr = [];
		var i;
		for (i = 0; i < rec.frames.length; i++) {
			fr.push({ startMs: Math.round(rec.frames[i].tick * rec.tickMs) });
		}
		var totalMs = Math.round(rec.totalTicks * rec.tickMs);
		for (i = 0; i < fr.length; i++) {
			var nxt = i + 1 < fr.length ? fr[i + 1].startMs : totalMs;
			fr[i].ms = Math.max(1, nxt - fr[i].startMs);
		}

		var sounds = rec.events.map(function (e) {
			return { ms: Math.round(e.tick * rec.tickMs), kind: e.kind, vol: e.vol };
		});

		var sty = TBTyping.style();
		var nat = document.createElement('canvas');
		nat.width = TBCore.W;
		nat.height = TBCore.H;
		var nctx = nat.getContext('2d');
		var big = null;
		var bctx = null;
		if (sc > 1) {
			big = document.createElement('canvas');
			big.width = TBCore.W * sc;
			big.height = TBCore.H * sc;
			bctx = big.getContext('2d');
			bctx.imageSmoothingEnabled = false; // crisp
		}

		return {
			frames: fr, totalMs: totalMs, sounds: sounds,
			w: TBCore.W * sc, h: TBCore.H * sc, scale: sc,
			loop: o.loop, sound: o.sound, bg: o.bg,
			render: function (i) {
				var d = rec.frames[i];
				nctx.clearRect(0, 0, nat.width, nat.height);
				TBCore.draw(nctx, {
					face: (d.expr && d.expr !== 'none') ? (faces[d.expr] || null) : null,
					lines: d.lines, limit: d.limit,
					textColor: sty.textColor, bgColor: sty.bgColor, bgAlpha: sty.bgAlpha, borderColor: sty.borderColor,
					arrow: d.dy !== null, arrowDy: d.dy || 0, arrowSmall: sty.arrowSmall
				});
				if (!big) return nat;
				bctx.clearRect(0, 0, big.width, big.height);
				bctx.drawImage(nat, 0, 0, big.width, big.height);
				return big;
			},
			progress: o.progress
		};
	}

	function save(blob, ext) {
		var a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = 'oneshot-dialogue.' + ext;
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
	}

	function init() {
		var fmt = document.getElementById('tx-fmt');
		var go = document.getElementById('tx-go');
		if (!fmt || !go || !order.length || typeof TBTyping === 'undefined') return;
		var info = document.getElementById('tx-info');
		var stat = document.getElementById('tx-status');
		var scaleSel = document.getElementById('tx-scale');
		var holdIn = document.getElementById('tx-hold');
		var busy = false;

		function say(t) { stat.textContent = t; }

		order.forEach(function (id) {
			var op = document.createElement('option');
			op.value = id;
			op.textContent = encs[id].label;
			fmt.appendChild(op);
		});

		function list(title, arr) {
			var h = '<div><strong>' + title + '</strong><ul>';
			arr.forEach(function (t) { h += '<li>' + t + '</li>'; });
			return h + '</ul></div>';
		}

		function showFmt() {
			var e = encs[fmt.value];
			info.innerHTML = list('Good for', e.good) + list('Watch out for', e.bad);
			scaleSel.value = String(e.defaultScale || 1);
			var rows = document.querySelectorAll('[data-opt]');
			for (var i = 0; i < rows.length; i++) {
				rows[i].hidden = (e.opts || []).indexOf(rows[i].getAttribute('data-opt')) < 0;
			}
		}

		function syncGo() {
			if (!go || busy) return;
			var n = typeof TBTyping.count === 'function' ? TBTyping.count() : 1;
			go.disabled = n <= 0;
		}

		function confirmHeavy(boxCount, frameCount) {
			var reasons = [];
			if (boxCount > MAX_BOXES) {
				reasons.push('You have ' + boxCount + ' textboxes (over ' + MAX_BOXES + ')');
			}
			if (frameCount > MAX_FRAMES) {
				reasons.push('File has has ' + frameCount + ' frames (over ' + MAX_FRAMES + ')');
			}
			if (!reasons.length) return true;
			return confirm('Heads up: ' + reasons.join(' and ') + '. Exporting might take a while or use lots of system resources. Continue anyway?');
		}

		fmt.addEventListener('change', showFmt);
		showFmt();
		syncGo();

		go.addEventListener('click', function () {
			if (busy) return;
			var boxCount = typeof TBTyping.count === 'function' ? TBTyping.count() : 0;
			if (boxCount <= 0) {
				syncGo();
				return;
			}
			if (boxCount > MAX_BOXES && !confirmHeavy(boxCount, 0)) {
				say('Export cancelled.');
				syncGo();
				return;
			}

			var e = encs[fmt.value];
			busy = true;
			go.disabled = true;
			say('Running!...');

			var hold = Math.max(0, Math.min(60000, parseInt(holdIn.value, 10) || 0));
			var rec;
			wait().then(function () {
				rec = TBTyping.record({ endHold: hold });
				if (rec.frames.length > MAX_FRAMES && !confirmHeavy(boxCount, rec.frames.length)) {
					throw new Error('CANCELLED');
				}
				var seen = {};
				rec.frames.forEach(function (f) {
					if (f.expr && f.expr !== 'none') seen[f.expr] = 1;
				});
				
				var names = Object.keys(seen);
				return Promise.all(names.map(loadImg)).then(function (ims) {
					var m = {};
					names.forEach(function (n, i) { m[n] = ims[i]; });
					return m;
				});
			}).then(function (faces) {
				var job = mkJob(rec, faces, {
					scale: parseInt(scaleSel.value, 10) || 1,
					loop: document.getElementById('tx-loop').checked,
					sound: document.getElementById('tx-sound').checked,
					bg: document.getElementById('tx-bg').value,
					progress: function (f, t) {
						say((t || 'Working') + (f != null ? ' ' + Math.round(f * 100) + '%' : ''));
					}
				});
				return e.encode(job);
			}).then(function (blob) {
				save(blob, e.ext);
				say('Done! ' + (blob.size / 1024).toFixed(0) + ' KB saved as oneshot-dialogue' + e.ext);
			}).catch(function (err) {
				if (err && err.message === 'CANCELLED') {
					say('Export cancelled');
					return;
				}
				console.error(err);
				say('Export failed: ' + (err && err.message ? err.message : err));
			}).then(function () {
				busy = false;
				syncGo();
			});
		});
	}

	window.addEventListener('load', init);

	return { register: register, wait: wait };
})();
