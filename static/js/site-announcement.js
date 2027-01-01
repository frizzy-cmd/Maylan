// site-announcement.js
// OMG! FINALLY REWRITTEN AND FIXED BUG! YES!

let curAnnonTxt = '';

document.addEventListener('DOMContentLoaded', async () => {
	try {
		const res = await fetch('/api/site/announcement');
		if (!res.ok) return;

		const data = await res.json();
		if (!data.active || !data.text) return;

		curAnnonTxt = data.text;

		// skip if user already closed this exact msg
		const dismissed = sessionStorage.getItem('dismissed_site_announcement');
		if (data.closable && dismissed === curAnnonTxt) {
			return;
		}

		const bar = document.createElement('div');
		bar.id = 'siteAnnouncementBar';
		bar.className = 'header-thing';
		bar.style.cssText = 'display: flex; justify-content: space-between; align-items: center; gap: 12px;';

		bar.innerHTML = `
			<div><b>Site Announcement:</b> ${escapeHtml(data.text)}</div>
			${data.closable ? `<button type="button" onclick="closeSiteAnnouncement()" aria-label="Dismiss" style="background: transparent; color: inherit; border: 0; font-size: 16px; cursor: pointer;">✖</button>` : ''}
		`;

		// under the toolbar, or top of the page if the page has none
		const tb = document.querySelector('.toolbar');
		if (tb) {
			tb.insertAdjacentElement('afterend', bar);
		} else {
			document.body.insertBefore(bar, document.body.firstChild);
		}
	} catch (e) {}
});

function closeSiteAnnouncement() {
	const bar = document.getElementById('siteAnnouncementBar');
	if (bar) bar.style.display = 'none';

	if (curAnnonTxt) {
		sessionStorage.setItem('dismissed_site_announcement', curAnnonTxt);
	}
}

function escapeHtml(str) {
	if (!str) return '';
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#039;');
}
