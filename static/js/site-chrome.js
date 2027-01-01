// site-chrome.js
// banner + toolbar for the inner pages & same markup as index just not pasted in A BILLION JILLION files
// swaps out the old #header no #header on the page = does nothing (404, check etc stay as they are rn)

// NAV below is the only place to edit when a page moves or gets added

(function () {
	var old = document.getElementById('header');
	if (!old || document.querySelector('.toolbar')) return;

	var NAV = [
		{ t: 'Home', h: '/' },
		{ t: 'Changelog', h: '/info/changelog.html' },
		{ t: 'Community', kids: [
			['Blog', '/blog', 'Posts'],
			['OneMessage', '/community/onemsg.html', 'Wall']
		] },
		{ t: 'Tools', kids: [
			['Textbox Typing', '/tools/textbox-typing.html'],
			['Textbox Generator', '/tools/textbox-generator.html'],
			['Audio Index', '/tools/audio-index.html'],
			['Graphics Index', '/tools/graphics-index.html'],
			['TWM Diagnostics', '/tools/twm-diagnostics.html']
		] },
		{ t: 'Mods / Projects', kids: [
			['Ling Launcher', '/tools/ling-launcher.html', '[!!]'],
			['Alula Editor', '/tools/p-settings-generate.html', 'Save'],
			['Cedric Reader', '/tools/cedric-reader.html'],
			['Calamus Toolkit', '/tools/calamus-toolkit.html'],
			['Rue Studio', '/tools/rue-studio.html'],
			['OnePresence', '/tools/onepresence.html'],
			['Magpie Collector', '/tools/magpie-collector.html']
		] },
		{ t: 'Settings', h: '/info/settings.html' },
		{ t: 'Legal', h: '/info/legal.html' }
	];

	function norm(p) {
		p = p.replace(/\.html$/, '').replace(/\/+$/, '');
		return p === '/index' ? '' : p;
	}

	var cur = norm(location.pathname);

	function here(h) {
		var n = norm(h);
		if (n === '') return cur === '';
		return cur === n || cur.indexOf(n + '/') === 0;
	}

	var nav = '';
	for (var i = 0; i < NAV.length; i++) {
		var it = NAV[i];

		if (!it.kids) {
			nav += '<div class="nav-item"><a href="' + it.h + '" class="nav-link' + (here(it.h) ? ' active' : '') + '">' + it.t + '</a></div>';
			continue;
		}

		var on = false;
		var kids = '';
		for (var k = 0; k < it.kids.length; k++) {
			var kid = it.kids[k];
			if (here(kid[1])) on = true;
			kids += '<a href="' + kid[1] + '"' + (here(kid[1]) ? ' class="active"' : '') + '>' + kid[0] + (kid[2] ? ' <span class="dd-tag">' + kid[2] + '</span>' : '') + '</a>';
		}

		nav += '<div class="nav-item"><button type="button" class="nav-trigger' + (on ? ' active' : '') + '">' + it.t +
			' <span class="caret">&#9662;</span></button><div class="dropdown">' + kids + '</div></div>';
	}

	var wrap = document.createElement('div');
	wrap.innerHTML =
		'<header class="site-header"><div class="banner-wrap">' +
		'<img src="/static/img/banner.gif" alt="" class="banner-img" onerror="this.style.display=\'none\'">' +
		'<div class="banner-overlay"><a href="/" class="banner-brand">' +
		'<img src="https://pfp.teaa.workers.dev" alt="Maylan" class="banner-avatar">' +
		'<div><h1 class="banner-title">Maylan&#39;s Homepage</h1><p class="banner-sub"></p></div>' +
		'</a></div></div></header>' +
		'<nav class="toolbar" aria-label="Main navigation">' + nav + '</nav>';

	var sub = document.getElementById('subtitle');
	var tag = (sub && sub.textContent.trim()) || 'maylan.html';
	wrap.querySelector('.banner-sub').textContent = tag;

	var par = old.parentNode;
	var rest = Array.prototype.slice.call(old.childNodes);
	while (wrap.firstChild) par.insertBefore(wrap.firstChild, old);

	for (var j = 0; j < rest.length; j++) {
		var nd = rest[j];
		var isLogo = nd.nodeType === 1 && nd.tagName === 'A' && nd.querySelector('#logo');
		var isSub = nd.nodeType === 1 && nd.id === 'subtitle';
		if (!isLogo && !isSub) par.insertBefore(nd, old);
	}
	par.removeChild(old);
})();
