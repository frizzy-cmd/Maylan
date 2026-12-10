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

// i dont wanna fucking explain this
// just fucking read the code
(function () {
	if (typeof TBExport === 'undefined') return;

	function pickMime(withAudio) {
		if (typeof MediaRecorder === 'undefined') return '';
		var list = withAudio
			? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
			: ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
		for (var i = 0; i < list.length; i++) {
			if (MediaRecorder.isTypeSupported(list[i])) return list[i];
		}
		return '';
	}

	function loadSnd(ac, url) {
		return fetch(url)
			.then(function (r) { return r.arrayBuffer(); })
			.then(function (ab) { return ac.decodeAudioData(ab); })
			.catch(function () { return null; });
	}

	function encode(job) {
		var mime = pickMime(job.sound);
		if (!mime) {
			return Promise.reject(new Error('This browser does not support WebM MediaRecorder!'));
		}

		var out = document.createElement('canvas');
		out.width = job.w;
		out.height = job.h;
		var octx = out.getContext('2d');
		octx.imageSmoothingEnabled = false;

		var stream = out.captureStream(60);
		var ac = null;
		var dest = null;
		var bufs = {};

		var prepAudio = Promise.resolve();
		if (job.sound && job.sounds.length) {
			var AC = window.AudioContext || window.webkitAudioContext;
			if (AC) {
				ac = new AC();
				dest = ac.createMediaStreamDestination();
				dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
				prepAudio = Promise.all([
					loadSnd(ac, 'static/audioindex/se/text.wav'), // Normal text.
					loadSnd(ac, 'static/audioindex/se/text_robot.wav') // [Robot text.]
				]).then(function (res) {
					bufs.n = res[0];
					bufs.r = res[1];
				});
			}
		}

		function paintFrame(idx) {
			octx.clearRect(0, 0, out.width, out.height);
			if (job.bg && job.bg !== 'transparent') {
				octx.fillStyle = job.bg;
				octx.fillRect(0, 0, out.width, out.height);
			}
			octx.drawImage(job.render(idx), 0, 0);
		}

		return prepAudio.then(function () {
			return new Promise(function (resolve, reject) {
				var chunks = [];
				var rec;
				try {
					rec = new MediaRecorder(stream, {
						mimeType: mime,
						videoBitsPerSecond: Math.max(2500000, job.w * job.h * 24)
					});
				} catch (e) {
					if (ac) ac.close();
					reject(e);
					return;
				}

				rec.ondataavailable = function (ev) {
					if (ev.data && ev.data.size > 0) chunks.push(ev.data);
				};
				rec.onerror = function (ev) {
					if (ac) ac.close();
					reject(ev.error || new Error('MediaRecorder failed'));
				};
				rec.onstop = function () {
					if (ac) ac.close();
					resolve(new Blob(chunks, { type: 'video/webm' }));
				};

				// draw a frame b4 start so first keyframe isnt blank
				paintFrame(0);
				rec.start(100);

				var startAt = performance.now();
				var curIdx = 0;

				if (ac) {
					if (ac.state === 'suspended') ac.resume();
					var baseT = ac.currentTime + 0.03;
					for (var s = 0; s < job.sounds.length; s++) {
						var ev = job.sounds[s];
						var buf = bufs[ev.kind];
						if (!buf) continue;
						var src = ac.createBufferSource();
						var gain = ac.createGain();
						src.buffer = buf;
						gain.gain.value = ev.vol;
						src.connect(gain);
						gain.connect(dest);
						src.start(baseT + ev.ms / 1000);
					}
				}

				function tick() {
					var elapsed = performance.now() - startAt;
					while (curIdx + 1 < job.frames.length && job.frames[curIdx + 1].startMs <= elapsed) {
						curIdx++;
					}
					paintFrame(curIdx);
					job.progress(Math.min(0.99, elapsed / Math.max(1, job.totalMs)), 'Recording WebM');

					if (elapsed >= job.totalMs) {
						setTimeout(function () {
							if (rec.state !== 'inactive') rec.stop();
						}, 60);
						return;
					}
					requestAnimationFrame(tick);
				}

				requestAnimationFrame(tick);
			});
		});
	}

	TBExport.register('webm', {
		label: 'WebM (video, supports sound)',
		ext: 'webm',
		opts: ['sound', 'bg'],
		defaultScale: 2,
		good: [
			'Includes the typing sound effects if Sound is checked',
			'Much smaller file size on long dialogues',
			'Scrubbable and pausable video',
			'Supported natively by Discord, YouTube, browsers, and etc'
		],
		bad: [
			'Takes real-time playback length to record (a dialogue that takes 10s takes 10s)',
			'Slight video compression, and transparency does not exist on most players (pick a backdrop color if needed)',
			'Safari / iOS can be picky with WebM playback'
		],
		encode: encode
	});
})();