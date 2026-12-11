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

// drawing bits shared by the textbox pages (typing page uses it)
// border + glyph code is the same as textbox-generator.js but it just not tied to its globals
// needs oneshot-font20.js loaded first
// TODO: move textbox-generator.js onto this too so theres only one copy

// prettier-ignore

// same list as textbox-generator.js
var TB_EXPRESSIONS = {Alula:["alula","alula_gasp","alula_oh","alula_pout","alula_speak"],BlueGatekeeper:["blue_gatekeeper"],Bookbot:["bookbot"],Calamus:["calamus","calamus_heh","calamus_sad","calamus_shame","calamus_shock","calamus_smile","calamus_smile2","calamus_speak","calamus_unknown"],Cedric:["cedric","cedric2","cedric3","cedric4","cedric_eek","cedric_hmm","cedric_sigh","cedric_sigh2","cedric_smile","cedric_talk","cedric_upset"],En:["en","en2","en3","en4","en5","en_distressed","en_distressed2","en_distressed_meow","en_distressed_talk","en_eyeclosed","en_eyeclosed2","en_less_sad","en_shock","en_upset","en_upset2","en_upset_meow"],George:["george1","george1_hm","george1_smile","george1_smug","george2","george2_NO","george2_grr","george2_sigh","george2_stress","george3","george3_cry","george3_sad","george3_sigh","george3_worry","george4","george4_golly","george4_omg","george4_oops","george4_smile","george5","george5_aww","george5_heh","george5_hmm","george5_sad","george5_sigh","george5_smile","george6","george6_fingerguns","george6_point","george6_shrug","george6_smile"],GreenGatekeeper:["green_gatekeeper"],Kelvin:["kelvin"],Kip:["kip","kip2","kip_heh","kip_huh","kip_pout","kip_sad","kip_sigh","kip_wink","kip_worry"],Ling:["ling","ling2","ling3","ling_hm","ling_hm2","ling_oh","ling_shock","ling_sigh","ling_smile"],Magpie:["magpie","magpie_hm","magpie_oh","magpie_smile"],Maize:["maize","maize_smile1","maize_smile2","maize_strain","maize_stress","maize_thisisfine"],Mason:["mason"],Niko:["niko","niko2","niko3","niko4","niko5","niko6","niko_83c","niko_cry","niko_distressed","niko_distressed2","niko_distressed_meow","niko_distressed_talk","niko_eyeclosed","niko_eyeclosed2","niko_huh","niko_less_sad","niko_pancakes","niko_sad","niko_shock","niko_speak","niko_surprised","niko_upset","niko_upset2","niko_upset_meow","niko_what","niko_what2","niko_wtf","niko_wtf2","niko_yawn"],Plight:["plight","plight3","plight_2","plight_2b","plight_scared","plight_shock","plight_sigh","plight_unknown","plight_why","plight_worry","plight_worry2","plight_wtf"],Prophetbot:["prophet","prophet_hmm","prophet_omg"],Proto:["proto1","proto1b","proto1c","proto2","proto2b","proto_disk","proto_eyeclosed","proto_gasp2","proto_jealous"],RedGatekeeper:["red_gatekeeper"],Rowbot:["rowbot","rowbot_off"],Rue:["rue","rue_dark","rue_oh","rue_sad","rue_sigh","rue_smile","rue_talk"],Shepherd:["shepherd"],Silver:["silver","silver2","silver3","silver_eyeclosed","silver_lookup","silver_rip","silver_rip0","silver_rip2","silver_square1","silver_worry"],Watcher:["watcher"]};

var TBCore = (function () {
	var W = 608;
	var H = 128;
	var MAXCH = 46;
	var MAXLN = 4;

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

	function border(c, col) {
		c.fillStyle = col;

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

		c.fillStyle = shiftCol(col, -76, -67, -4);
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

		c.fillStyle = shiftCol(col, 0, 76, 11);
		c.fillRect(6, 4, 596, 2);
		c.fillRect(4, 6, 2, 116);
		c.fillRect(6, 6, 2, 2);
		c.fillRect(6, 120, 2, 2);
		c.fillRect(6, 122, 596, 2);
		c.fillRect(600, 6, 2, 2);
		c.fillRect(602, 6, 2, 116);
		c.fillRect(600, 120, 2, 2);
	}

	// scbo
	function smallArrow(c, col, dy) {
		c.save();
		c.translate(0, dy);

		c.fillStyle = '#000'; // shadow
		c.fillRect(309, 117, 1, 1);
		c.fillRect(308, 118, 1, 1);
		c.fillRect(307, 119, 1, 1);
		c.fillRect(306, 120, 1, 1);
		c.fillRect(305, 121, 1, 1);

		c.fillStyle = shiftCol(col, 0, 76, 11);
		c.fillRect(301, 117, 7, 1);
		c.fillRect(302, 118, 5, 1);
		c.fillRect(303, 119, 3, 1);
		c.fillRect(304, 120, 1, 1);

		c.fillStyle = col; // outline
		c.fillRect(300, 117, 1, 1);
		c.fillRect(308, 117, 1, 1);
		c.fillRect(301, 118, 1, 1);
		c.fillRect(307, 118, 1, 1);
		c.fillRect(302, 119, 1, 1);
		c.fillRect(306, 119, 1, 1);
		c.fillRect(303, 120, 1, 1);
		c.fillRect(305, 120, 1, 1);
		c.fillRect(304, 121, 1, 1);

		c.fillStyle = '#fff';
		c.fillRect(303, 118, 2, 1);
		c.restore();
	}

	// sdy
	function arrow(c, col, dy, small) {
		if (small) return smallArrow(c, col, dy);
		c.save();
		c.translate(0, dy);

		c.fillStyle = col;
		c.fillRect(307, 117, 1, 1);
		c.fillRect(306, 118, 1, 1);
		c.fillRect(305, 119, 1, 1);

		c.fillStyle = shiftCol(col, 0, 23, 4);
		c.fillRect(299, 117, 8, 1);
		c.fillRect(300, 118, 1, 1);
		c.fillRect(301, 119, 1, 1);

		c.fillStyle = shiftCol(col, 0, 76, 11);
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

		c.restore();
	}

	function text(c, lns, limit, col) {
		c.fillStyle = col;
		var left = limit;
		for (var i = 0; i < lns.length && left > 0; i++) {
			var pen = 20;
			var base = 34 + 24 * i;
			var chars = Array.from(lns[i]);
			for (var j = 0; j < chars.length && left > 0; j++, left--) {
				var g = OS_FONT20[chars[j].codePointAt(0)];
				if (!g) {
					pen += 10;
					continue;
				}
				var rows = g[4] ? g[4].split(',') : [];
				for (var r = 0; r < rows.length; r++) {
					var bits = parseInt(rows[r], 16);
					for (var x = 0; x < g[2]; x++) {
						if (bits & (1 << (g[2] - 1 - x))) {
							c.fillRect(pen + g[0] + x, base + g[1] + r, 1, 1);
						}
					}
				}
				pen += g[5];
			}
		}
	}

	// face, lines, limit, textColor, bgColor, bgAlpha (2 hex chars), borderColor, arrow, arrowDy
	function draw(c, o) {
		c.imageSmoothingEnabled = false;
		c.clearRect(0, 0, W, H);

		c.fillStyle = o.bgColor + o.bgAlpha;
		c.fillRect(5, 5, 595, 118);

		border(c, o.borderColor);
		// if (o.face) c.drawImage(o.face, 497, 17, 96, 96);
		if (o.face && o.face !== 'none') c.drawImage(o.face, 497, 17, 96, 96);
		// No face support here.
		text(c, o.lines, o.limit, o.textColor);
		if (o.arrow) arrow(c, o.borderColor, o.arrowDy || 0, o.arrowSmall);
	}

	// @wait500ms / @wait1s / @wait0.5s pauses typing
	// @face:niko_smile swaps the face
	// never drawn
	// @face:none = no face
	var TAG = /@wait(\d+(?:\.\d+)?)(ms|s)|@face:([A-Za-z0-9_]+)/gi;

	var EXPR_SET = { none: true };
	Object.keys(TB_EXPRESSIONS).forEach(function (c) {
		TB_EXPRESSIONS[c].forEach(function (x) { EXPR_SET[x] = true; });
	});

	// CUT TAG OUT AND GIVE BACK TEXT WHERE THEY WERWE
	function split(str) {
		var plain = '';
		var tags = {};
		var n = 0;
		var last = 0;
		var m;
		TAG.lastIndex = 0;
		while ((m = TAG.exec(str))) {
			if (m[3]) {
				var nm = m[3];
				while (nm && !EXPR_SET[nm]) nm = nm.slice(0, -1);
				if (!nm) continue; 
				m[0] = '@face:' + nm;
				m[3] = nm;
				TAG.lastIndex = m.index + m[0].length;
			}
			var chunk = str.slice(last, m.index);
			plain += chunk;
			n += Array.from(chunk).filter(function (ch) { return ch !== '\n'; }).length;
			var num = parseFloat(m[1]);
			(tags[n] = tags[n] || []).push(m[3] ? { raw: m[0], face: m[3] } : { raw: m[0], ms: m[2].toLowerCase() === 's' ? num * 1000 : num });
			last = m.index + m[0].length;
		}
		plain += str.slice(last);
		return { plain: plain, tags: tags };
	}

	function parse(str) {
		var s = split(str);
		var pauses = {};
		var faces = {};
		for (var k in s.tags) {
			pauses[k] = s.tags[k].reduce(function (a, t) { return a + (t.ms || 0); }, 0);
			s.tags[k].forEach(function (t) { if (t.face) faces[k] = t.face; });
		}
		return { text: s.plain, pauses: pauses, faces: faces };
	}

	function clamp(str) {
		var s = split(str);
		var chars = Array.from(clampPlain(s.plain));
		var out = '';
		var n = 0;
		for (var i = 0; i < chars.length; i++) {
			if (chars[i] !== '\n') {
				if (s.tags[n]) out += s.tags[n].map(function (t) { return t.raw; }).join('');
				n++;
			}
			out += chars[i];
		}
		if (s.tags[n]) out += s.tags[n].map(function (t) { return t.raw; }).join('');
		return out;
	}

	// like clamplines
	function clampPlain(str) {
		var lns = str.split('\n');
		for (var i = 0; i < lns.length; i++) {
			while (lns[i].length > MAXCH) {
				var a = lns[i].slice(0, MAXCH);
				var b = lns[i].slice(MAXCH);
				lns[i] = a;
				lns.splice(i + 1, 0, b);
			}
		}
		return lns.slice(0, MAXLN).join('\n');
	}

	// TODO: share this with textbox-generator.js.
	var crcTbl = null;

	function calcCrc(buf) {
		if (!crcTbl) {
			crcTbl = new Uint32Array(256);
			for (var n = 0; n < 256; n++) {
				var c = n;
				for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
				crcTbl[n] = c >>> 0;
			}
		}
		var crc = 0xffffffff;
		for (var i = 0; i < buf.length; i++) crc = crcTbl[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
		return (crc ^ 0xffffffff) >>> 0;
	}

	function be32(n, out, off) {
		out[off] = (n >>> 24) & 0xff;
		out[off + 1] = (n >>> 16) & 0xff;
		out[off + 2] = (n >>> 8) & 0xff;
		out[off + 3] = n & 0xff;
	}

	function latin(str) {
		var out = new Uint8Array(str.length);
		for (var i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
		return out;
	}

	function tagPng(blob) {
		return blob.arrayBuffer().then(function (ab) {
			var src = new Uint8Array(ab);
			var kw = latin('Comment');
			var val = latin('This image was created with the Textbox Typing tool at maylan.teaa.workers.dev/textbox-typing.html');

			var dataLen = kw.length + 1 + val.length;
			var chunk = new Uint8Array(12 + dataLen);
			be32(dataLen, chunk, 0);
			chunk.set([0x74, 0x45, 0x58, 0x74], 4); // tEXt
			chunk.set(kw, 8);
			chunk[8 + kw.length] = 0; // null sep
			chunk.set(val, 9 + kw.length);
			be32(calcCrc(chunk.subarray(4, 8 + dataLen)), chunk, 8 + dataLen);

			var pos = 8;
			var cut = src.length;
			while (pos + 8 <= src.length) {
				var len = ((src[pos] << 24) | (src[pos + 1] << 16) | (src[pos + 2] << 8) | src[pos + 3]) >>> 0;
				if (src[pos + 4] === 0x49 && src[pos + 5] === 0x45 && src[pos + 6] === 0x4e && src[pos + 7] === 0x44) {
					cut = pos;
					break;
				}
				pos += 12 + len;
			}

			var out = new Uint8Array(src.length + chunk.length);
			out.set(src.subarray(0, cut), 0);
			out.set(chunk, cut);
			out.set(src.subarray(cut), cut + chunk.length);
			return new Blob([out], { type: 'image/png' });
		});
	}

	return { W: W, H: H, draw: draw, clamp: clamp, parse: parse, tagPng: tagPng, crc32: calcCrc };
})();
