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

// gif89a exporter for textbox-typing.html
// ALASO ZERO LIBS

// quantizes each frame to <-255 colors
// +1 trans slot when needed and packs lzw sub-blocks by hand
(function () {
	if (typeof TBExport === 'undefined') return;

	function u16(n, out, off) {
		out[off] = n & 0xff;
		out[off + 1] = (n >>> 8) & 0xff;
	}

	function strBytes(s) {
		var a = new Uint8Array(s.length);
		for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
		return a;
	}

	function buildPalette(rgba, maxCols) {
		var seen = {};
		var cols = [];
		for (var i = 0; i < rgba.length; i += 4) {
			if (rgba[i + 3] < 128) continue;
			var key = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
			if (!seen[key]) {
				seen[key] = 1;
				cols.push([rgba[i], rgba[i + 1], rgba[i + 2]]);
			}
		}
		if (!cols.length) return [[0, 0, 0]];
		if (cols.length <= maxCols) return cols;

		var buckets = [cols];
		while (buckets.length < maxCols) {
			var bestIdx = -1;
			var bestRange = -1;
			var bestCh = 0;
			for (var b = 0; b < buckets.length; b++) {
				var list = buckets[b];
				if (list.length < 2) continue;
				for (var ch = 0; ch < 3; ch++) {
					var mn = 255, mx = 0;
					for (var k = 0; k < list.length; k++) {
						var v = list[k][ch];
						if (v < mn) mn = v;
						if (v > mx) mx = v;
					}
					if (mx - mn > bestRange) {
						bestRange = mx - mn;
						bestIdx = b;
						bestCh = ch;
					}
				}
			}
			if (bestIdx < 0 || bestRange === 0) break;
			var target = buckets[bestIdx].slice().sort(function (a, b) {
				return a[bestCh] - b[bestCh];
			});
			var mid = target.length >> 1;
			buckets.splice(bestIdx, 1, target.slice(0, mid), target.slice(mid));
		}

		return buckets.map(function (list) {
			var r = 0, g = 0, b = 0;
			for (var i = 0; i < list.length; i++) {
				r += list[i][0];
				g += list[i][1];
				b += list[i][2];
			}
			var n = list.length;
			return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
		});
	}

	function mapPixels(rgba, pal, transIdx) {
		var n = rgba.length >> 2;
		var out = new Uint8Array(n);
		var cache = {};
		for (var i = 0; i < n; i++) {
			var o = i << 2;
			if (rgba[o + 3] < 128 && transIdx >= 0) {
				out[i] = transIdx;
				continue;
			}
			var r = rgba[o], g = rgba[o + 1], b = rgba[o + 2];
			var key = (r << 16) | (g << 8) | b;
			var hit = cache[key];
			if (hit === undefined) {
				var best = 0;
				var bestD = 1e9;
				for (var p = 0; p < pal.length; p++) {
					var dr = r - pal[p][0];
					var dg = g - pal[p][1];
					var db = b - pal[p][2];
					var d = dr * dr + dg * dg + db * db;
					if (d < bestD) {
						bestD = d;
						best = p;
						if (d === 0) break;
					}
				}
				hit = best;
				cache[key] = hit;
			}
			out[i] = hit;
		}
		return out;
	}

	// varwidth lzw encoder = gif sub block
	function lzwEncode(indices, minCodeSize) {
		var clearCode = 1 << minCodeSize;
		var eoiCode = clearCode + 1;
		var nextCode = eoiCode + 1;
		var codeSize = minCodeSize + 1;
		var dict = new Map();

		var bytes = [];
		var curByte = 0;
		var curBits = 0;

		function emit(code) {
			curByte |= (code << curBits);
			curBits += codeSize;
			while (curBits >= 8) {
				bytes.push(curByte & 0xff);
				curByte >>>= 8;
				curBits -= 8;
			}
		}

		emit(clearCode);
		if (indices.length > 0) {
			var prefix = indices[0];
			for (var i = 1; i < indices.length; i++) {
				var k = indices[i];
				var key = (prefix << 12) | k;
				var found = dict.get(key);
				if (found !== undefined) {
					prefix = found;
				} else {
					emit(prefix);
					if (nextCode < 4096) {
						dict.set(key, nextCode++);
						if (nextCode > (1 << codeSize) && codeSize < 12) {
							codeSize++;
						}
					} else {
						emit(clearCode);
						dict.clear();
						nextCode = eoiCode + 1;
						codeSize = minCodeSize + 1;
					}
					prefix = k;
				}
			}
			emit(prefix);
		}
		emit(eoiCode);
		if (curBits > 0) bytes.push(curByte & 0xff);

		// pack  <=255 byte sub-blocks + block term
		var out = [];
		for (var p = 0; p < bytes.length; p += 255) {
			var slice = bytes.slice(p, p + 255);
			out.push(slice.length);
			for (var j = 0; j < slice.length; j++) out.push(slice[j]);
		}
		out.push(0);
		return new Uint8Array(out);
	}

	function encode(job) {
		var w = job.w;
		var h = job.h;
		var useTrans = !job.bg || job.bg === 'transparent';
		var work = document.createElement('canvas');
		work.width = w;
		work.height = h;
		var wctx = work.getContext('2d', { willReadFrequently: true });
		wctx.imageSmoothingEnabled = false;

		var chunks = [];
		chunks.push(strBytes('GIF89a'));

		// LSD
		// i think gce is somehwere down there
		var lsd = new Uint8Array(7);
		u16(w, lsd, 0);
		u16(h, lsd, 2);
		lsd[4] = 0x70;
		lsd[5] = 0;
		lsd[6] = 0;
		chunks.push(lsd);

		if (job.loop) {
			// NETSCAPE2.0 loop extension (0 = infinite)
			// this is fucking utter magic bro
			chunks.push(new Uint8Array([
				0x21, 0xff, 0x0b,
				0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
				0x03, 0x01, 0x00, 0x00, 0x00
			]));
		}

		var merged = [];
		for (var i = 0; i < job.frames.length; i++) {
			var f = job.frames[i];
			if (merged.length && f.ms < 10) {
				merged[merged.length - 1].ms += f.ms;
			} else {
				merged.push({ idx: i, ms: f.ms });
			}
		}

		function step(k) {
			if (k >= merged.length) return Promise.resolve();
			var item = merged[k];

			wctx.clearRect(0, 0, w, h);
			if (!useTrans) {
				wctx.fillStyle = job.bg;
				wctx.fillRect(0, 0, w, h);
			}
			wctx.drawImage(job.render(item.idx), 0, 0);

			var rgba = wctx.getImageData(0, 0, w, h).data;
			var maxCols = useTrans ? 255 : 256;
			var pal = buildPalette(rgba, maxCols);
			var transIdx = useTrans ? pal.length : -1;
			if (useTrans) pal.push([0, 0, 0]);

			var bits = 1;
			while ((1 << bits) < pal.length) bits++;
			var tableSize = 1 << bits;
			var minCodeSize = Math.max(2, bits);

			var cs = Math.max(1, Math.min(65535, Math.round(item.ms / 10)));
			var gce = new Uint8Array(8);
			gce[0] = 0x21;
			gce[1] = 0xf9;
			gce[2] = 0x04;
			gce[3] = (2 << 2) | (useTrans ? 1 : 0);
			u16(cs, gce, 4);
			gce[6] = useTrans ? transIdx : 0;
			gce[7] = 0x00;
			chunks.push(gce);

			// image desc + lct
			var desc = new Uint8Array(10);
			desc[0] = 0x2c;
			u16(0, desc, 1);
			u16(0, desc, 3);
			u16(w, desc, 5);
			u16(h, desc, 7);
			desc[9] = 0x80 | (bits - 1); // local color table flag + size
			chunks.push(desc);

			var lct = new Uint8Array(tableSize * 3);
			for (var p = 0; p < pal.length; p++) {
				lct[p * 3] = pal[p][0];
				lct[p * 3 + 1] = pal[p][1];
				lct[p * 3 + 2] = pal[p][2];
			}
			chunks.push(lct);

			var idxBuf = mapPixels(rgba, pal, transIdx);
			var lzw = lzwEncode(idxBuf, minCodeSize);
			chunks.push(new Uint8Array([minCodeSize]));
			chunks.push(lzw);

			if (k % 12 === 0) {
				job.progress(k / merged.length, 'Encoding GIF');
				return TBExport.wait().then(function () { return step(k + 1); });
			}
			return step(k + 1);
		}

		return step(0).then(function () {
			chunks.push(new Uint8Array([0x3b])); // GIF trailer
			return new Blob(chunks, { type: 'image/gif' });
		});
	}

	TBExport.register('gif', {
		label: 'GIF (wide compatibility, 256 colors)',
		ext: 'gif',
		opts: ['loop', 'bg'],
		defaultScale: 1,
		good: [
			'Works basically everywhere (Discord, chats, old browsers, forums)',
			'Supports looping natively',
			'No waiting for real-time playback while exporting',
			'Supports full transparency (on/off pixels)'
		],
		bad: [
			'No semi-transparent glass box — pixels are either 100% solid or 100% invisible (pick a Backdrop color if edges look bad)',
			'Limited to 256 colors per frame, so subtle face shading can dither/band slightly',
			'Frame timing rounds to 10ms steps (1/100s), so speed can drift slightly from 60fps',
		],
		encode: encode
	});
})();