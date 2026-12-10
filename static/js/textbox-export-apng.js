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

// apng encoder for textbox-typing
// NO LIBRARIES

// canvas make png per frame only part that changed
// pull zlip data out of each one and glue them into a apng by hand
(function () {
	if (typeof TBExport === 'undefined') return;

	function be32(n, out, off) {
		out[off] = (n >>> 24) & 0xff;
		out[off + 1] = (n >>> 16) & 0xff;
		out[off + 2] = (n >>> 8) & 0xff;
		out[off + 3] = n & 0xff;
	}

	function rd32(b, o) {
		return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
	}

	function chunk(type, data) {
		var out = new Uint8Array(12 + data.length);
		be32(data.length, out, 0);
		for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
		out.set(data, 8);
		be32(TBCore.crc32(out.subarray(4, 8 + data.length)), out, 8 + data.length);
		return out;
	}

	function readPng(u8) {
		var pos = 8;
		var ihdr = null;
		var parts = [];
		var tot = 0;
		while (pos + 8 <= u8.length) {
			var len = rd32(u8, pos);
			var t = String.fromCharCode(u8[pos + 4], u8[pos + 5], u8[pos + 6], u8[pos + 7]);
			var d = u8.subarray(pos + 8, pos + 8 + len);
			if (t === 'IHDR') ihdr = d.slice();
			if (t === 'IDAT') { parts.push(d); tot += d.length; }
			pos += 12 + len;
		}
		var idat = new Uint8Array(tot);
		var o = 0;
		parts.forEach(function (p) { idat.set(p, o); o += p.length; });
		return { ihdr: ihdr, idat: idat };
	}

	function toPng(cv) {
		return new Promise(function (ok, no) {
			cv.toBlob(function (b) { b ? ok(b) : no(new Error('canvas toBlob failed')); }, 'image/png');
		}).then(function (b) { return b.arrayBuffer(); }).then(function (ab) { return readPng(new Uint8Array(ab)); });
	}

	function encode(job) {
		var w = job.w;
		var h = job.h;
		var cut = document.createElement('canvas');
		var cctx = cut.getContext('2d');
		var frames = []; // { x, y, w, h, ms, png }
		var prev = null;
		var base = null;

		function crop(src, x, y, cw, ch) {
			cut.width = cw;
			cut.height = ch;
			cctx.clearRect(0, 0, cw, ch);
			cctx.drawImage(src, x, y, cw, ch, 0, 0, cw, ch);
			return toPng(cut);
		}

		function step(i) {
			if (i >= job.frames.length) return Promise.resolve();
			var cv = job.render(i);
			var dat = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
			var px = new Uint32Array(dat.buffer);
			var x0 = w, y0 = h, x1 = -1, y1 = -1;

			if (!prev) {
				x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1;
			} else {
				for (var y = 0; y < h; y++) {
					var row = y * w;
					for (var x = 0; x < w; x++) {
						if (px[row + x] !== prev[row + x]) {
							if (x < x0) x0 = x;
							if (x > x1) x1 = x;
							if (y < y0) y0 = y;
							y1 = y;
						}
					}
				}
			}
			prev = px.slice();

			if (x1 < 0) {
				frames[frames.length - 1].ms += job.frames[i].ms;
				return next();
			}

			var fw = x1 - x0 + 1;
			var fh = y1 - y0 + 1;
			var ms = job.frames[i].ms;
			return crop(cv, x0, y0, fw, fh).then(function (png) {
				if (base && (png.ihdr[8] !== base[8] || png.ihdr[9] !== base[9])) {
					fw = w; fh = h; x0 = 0; y0 = 0;
					return crop(cv, 0, 0, w, h);
				}
				return png;
			}).then(function (png) {
				if (!base) base = png.ihdr;
				else if (png.ihdr[8] !== base[8] || png.ihdr[9] !== base[9]) {
					throw new Error('Browser gave mixed png formats, try the WebM export.. Sorry');
				}
				frames.push({ x: x0, y: y0, w: fw, h: fh, ms: ms, png: png });
				return next();
			});

			function next() {
				if (i % 20 === 0) job.progress(i / job.frames.length, 'Encoding frames');
				return TBExport.wait().then(function () { return step(i + 1); });
			}
		}

		return step(0).then(function () {
			job.progress(0.95, 'Building APNG');
			var parts = [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])];

			// frame 1 decide ihdr and since it fullsize that work as canvas size
			var hd = frames[0].png.ihdr;
			parts.push(chunk('IHDR', hd));

			var ac = new Uint8Array(8);
			be32(frames.length, ac, 0);
			be32(job.loop ? 0 : 1, ac, 4); // 0 plays = forever
			parts.push(chunk('acTL', ac));

			var seq = 0;
			frames.forEach(function (f, i) {
				var fc = new Uint8Array(26);
				be32(seq++, fc, 0);
				be32(f.w, fc, 4);
				be32(f.h, fc, 8);
				be32(f.x, fc, 12);
				be32(f.y, fc, 16);
				var d = Math.min(65535, f.ms); // delay is a uint16 so ~65s max per frame? i think im right tho
				fc[20] = (d >> 8) & 0xff;
				fc[21] = d & 0xff;
				fc[22] = 0x03; fc[23] = 0xe8; // den = 1000 so delay is in ms
				fc[24] = 0; // dispose none
				fc[25] = 0; // blend source
				parts.push(chunk('fcTL', fc));

				if (i === 0) {
					parts.push(chunk('IDAT', f.png.idat));
				} else {
					var fd = new Uint8Array(4 + f.png.idat.length);
					be32(seq++, fd, 0);
					fd.set(f.png.idat, 4);
					parts.push(chunk('fdAT', fd));
				}
			});
			parts.push(chunk('IEND', new Uint8Array(0)));

			return TBCore.tagPng(new Blob(parts, { type: 'image/png' }));
		});
	}

	TBExport.register('apng', {
		label: 'APNG (lossless, transparent)',
		ext: 'png',
		opts: ['loop'],
		defaultScale: 1,
		good: [
			'Pixel perfect, no compression blur at all',
			'Keeps the see-through textbox',
			'Exports almost instantly',
			'Great for Discord, Twitter/X, forums, wikis and editing later'
		],
		bad: [
			'No sound, it is just an image',
			'Gets big on long dialogues, but 1x stays small since only changed pixels are stored',
			'A few sites only show the first frame or turn it into a still image',
			'You cannot scrub or pause it like a video'
		],
		encode: encode
	});
})();
