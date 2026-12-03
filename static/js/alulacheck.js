// AlulaVerify CLIENT !! - v0.1

// CLIENT !!
// CLIENT !!
// CLIENT !!
// CLIENT !!
// CLIENT !!

// we make a proof of work puzzle then asks the server to let us thru

var startTime = null;
var hashCount = 0;
var dotsState = 0;

// made these more safer
function sanitizeDest(raw) {
    if (!raw || raw.charAt(0) !== '/' || raw.charAt(1) === '/' || raw.charAt(1) === '\\') {
        return 'index.html';
    }
    return raw;
}

function getDest() {
    var params = new URLSearchParams(window.location.search);
    return sanitizeDest(params.get('dest'));
}

function animateDots() {
    var dotsEl = document.getElementById('dots');
    var patterns = ['.', '..', '...'];
    dotsState = (dotsState + 1) % patterns.length;
    if (dotsEl) dotsEl.textContent = patterns[dotsState];
}

// worker code as a blob.. keeps ui thread from freezing while we ummmmmmmmmmmmm
var workerCode = `
				self.onmessage = async function(e) {
					var salt = e.data.salt;
					var difficulty = e.data.difficulty;
					var nonce = 0;
					var target = '0'.repeat(difficulty);
					var lastReport = Date.now();

					while (true) {
						var input = salt + nonce;
						var enc = new TextEncoder().encode(input);
						var hashBuf = await crypto.subtle.digest('SHA-256', enc);
						var hashArr = Array.from(new Uint8Array(hashBuf));
						var hashHex = hashArr.map(function(b) { return b.toString(16).padStart(2, '0'); }).join('');

						if (hashHex.substring(0, difficulty) === target) {
							self.postMessage({ done: true, nonce: nonce, hash: hashHex });
							return;
						}

						nonce++;

						if (Date.now() - lastReport > 200) {
							self.postMessage({ done: false, hashCount: nonce });
							lastReport = Date.now();
						}
					}
				};
			`;

async function startVerify() {
    document.getElementById('verifyBox').style.display = 'block';

    var challengeRes;
    try {
        challengeRes = await fetch('/api/alulaverify/challenge', { method: 'POST' });
        if (!challengeRes.ok) throw new Error('bad challenge response');
    } catch (e) {
        showFail();
        return;
    }

    var challenge = await challengeRes.json();
    var salt = challenge.salt;
    var difficulty = challenge.difficulty;
    var signature = challenge.signature;

    document.getElementById('diffText').textContent = difficulty;
    document.getElementById('dtDiff').textContent = difficulty;
    document.getElementById('dtSalt').textContent = salt.substring(0, 12) + '...';

    if (typeof Worker === "undefined" || !window.crypto || !crypto.subtle) {
        if (typeof tryLegacyFallback === "function") {
            tryLegacyFallback();
        } else {
            showFail();
        }
        return;
    }

    var blob = new Blob([workerCode], { type: 'application/javascript' });
    var worker = new Worker(URL.createObjectURL(blob));

    worker.onerror = function () {
        try { worker.terminate(); } catch (e) {}
        if (typeof tryLegacyFallback === "function") {
            tryLegacyFallback();
        } else {
            showFail();
        }
    };

    worker.onmessage = async function (e) {
        if (!e.data.done) {
            hashCount = e.data.hashCount;
            var elapsedSec = (Date.now() - startTime) / 1000;
            var kHs = elapsedSec > 0 ? (hashCount / elapsedSec / 1000).toFixed(2) : '0';
            document.getElementById('speedText').textContent = kHs;
            document.getElementById('dtHashes').textContent = hashCount;
            return;
        }

        // WE FOUND IT
        worker.terminate();
        var totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
        document.getElementById('dtNonce').textContent = e.data.nonce;
        document.getElementById('dtTime').textContent = totalTime + 's';
                            // lol dt = deltarune lmaoooooo
        document.getElementById('statusText').textContent = 'Verified successfully!';

        try {
            var verifyRes = await fetch('/api/alulaverify/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ salt: salt, nonce: e.data.nonce, signature: signature })
            });

            if (!verifyRes.ok) throw new Error('verify failed');

            setTimeout(function () {
                window.location.href = getDest();
            }, 400);
        } catch (err) {
            showFail();
        }
    };

    startTime = Date.now();
    worker.postMessage({ salt: salt, difficulty: difficulty });
}

function showFail() {
    document.getElementById('failBox').style.display = 'block';
    document.getElementById('statusText').textContent = 'Failed to verify, Refresh this page, or consider emailing support: support.kipsite@gmail.com';
}

// OT1C start
// fb incase if user is old browser that doest like the stuff above
function tryLegacyFallback() {
	var fbBtn = document.getElementById("legacyFallbackBtn");
	if (fbBtn) fbBtn.disabled = true;

	try {
		var xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/alulaverify/legacy-pass", true);
        xhr.setRequestHeader("Content-Type", "application/json");
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                var dst = "index.html";
                try {
                    var m = window.location.search.match(/[?&]dest=([^&]+)/);
                    if (m && m[1]) dst = sanitizeDest(decodeURIComponent(m[1]));
                } catch (e) { }
                window.location.href = dst;
            } else if (fbBtn) {
                fbBtn.disabled = false;
            }
        };
		xhr.send(JSON.stringify({ ua: navigator.userAgent || "" }));
	} catch (e) {
		if (fbBtn) fbBtn.disabled = false;
	}
}
// OT1C end

setInterval(animateDots, 500);
startVerify();