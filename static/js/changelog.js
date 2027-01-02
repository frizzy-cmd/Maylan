// changelog.js

var WHAT_CHANGED = [
	{
		version: "v2.5.1",
		date: "January 2, 2027",
		category: "Website",
		title: "Minor Fixes & Changes",
		changes: [
			"Removed some buttons in the settings page that was used for the old theme thing",
			"Updated the text in 404 page"
		]
	},
	{
		version: "v2.5.0",
		date: "January 1, 2027",
		category: "Website",
		title: "Total Site Redesign",
		changes: [
			"HAPPY NEW YEARS EVERYBODY!! WELCOME TO 2027!!",
			"As part of it being 2027, I've redesigned the entire website :) It should be more user & eye friendly now, so that's that!",
			"Longley, OT1C: Contributed",
			"Maylan: Deprecated Terminus font & theme checking in TWM Diagnostics",
			"Maylan: Deprecated themes as it is obsolete for the site redesign."
		]
	},
	{
		version: "v2.4.4",
		date: "December 22, 2026",
		category: "Website",
		title: "Caching",
		changes: [
			"Maylan: Made it so that if pfp.teaa.workers.dev updates, user won't have to manually do Ctrl + Shift + R for new icon to appear"
		]
	},
	{
		version: "v2.4.3",
		date: "December 12, 2026",
		category: "Website",
		title: "Audio Index Fix",
		changes: [
			"Maylan: Fixed phone_outgoing.wav not playing in the Audio Index"
		]
	},
	{
		version: "v2.4.2",
		date: "December 11, 2026",
		category: "Website",
		title: "Homepage Update",
		changes: [
			"Maylan: Updated homepage to be a bit reactive i guess"
		]
	},
	{
		version: "v2.4.1",
		date: "December 11, 2026",
		category: "Website",
		title: "Textbox Typing Update",
		changes: [
			"Longley: Added no face option"
		]
	},
	{
		version: "v2.4.0",
		date: "December 11, 2026",
		category: "Website",
		title: "Organized Webpages",
		changes: [
			"Maylan, OT1C, Longley: Organized webpages into folders",
			"Longley: Separated tools and community in the homepage sidebar",
			"If you type a webpage (e.g. /calamus-toolkit), it will redirect you to /tools/calamus-toolkit, maintaning compatibility",
		]
	},
	{
		version: "v2.3.1",
		date: "December 11, 2026",
		category: "Website",
		title: "Textbox Typing Update",
		changes: [
			"Maylan: Added a new dialogue to the default dialogue option",
			"This is the 100th commit of the repository! 12/11/2026",
		]
	},
	{
		version: "v2.3.0",
		date: "December 10, 2026",
		category: "Website",
		title: "Textbox Typing & TWM Diagnostics",
		changes: [
			"Maylan, OT1C, Longley: Created Textbox Typing! It's like Textbox Generator, but its animated! This took us a while :)",
			"Maylan, Longley: Updated TWM Diagnostics to include more fields",
			"Slight bug fixes",
		]
	},
	{
		version: "v2.2.3 [v1.1.2-RC for AlulaVerify]",
		date: "December 10, 2026",
		category: "Website",
		title: "AlulaVerify Update",
		changes: [
			"Maylan, OT1C: Added options to AlulaVerify gate to switch between 'sus' or 'off' or 'all'",
			"'sus' only challenges suspicious requests.",
			"'off' disables AlulaVerify completely.",
			"'all' challenges everyone."
		]
	},
	{
		version: "v2.2.1 [v1.1.1-RC for AlulaVerify]",
		date: "December 3, 2026",
		category: "Website",
		title: "AlulaVerify Update",
		changes: [
			"Maylan, OT1C: Updated AlulaVerify to redirect to index.html if a forbidden ?dest= parameter is used.",
			"You no longer get redirected to google.com if you get a link with ?dest=https://google.com."
		]
	},
	{
		version: "v2.2.0 [v1.1.0-RC for AlulaVerify]",
		date: "November 28, 2026",
		category: "Website",
		title: "Incompatible Browsers/Devices Update",
		changes: [
			"Maylan, OT1C: Updated AlulaVerify to fallback to a safer PoW method for old browsers and/or devices.",
			"Maylan, OT1C: Old browsers/devices should be able to proceed now!"
		]
	},
	{
		version: "v1.0.0",
		date: "November 28, 2026",
		category: "Project",
		title: "Calamus Toolkit update",
		changes: [
			"Updated to v1.0.0",
			"UI-friendly Map ID Jump, Switch Flip (formerly Dev State Flip), and BGM Jukebox!",
			"Jumping to a map does not TP you to X:15 Y:15 by default now, instead, it finds the nearest walkable tile, and TPs you there. If none are found, you get TPed to X:15 Y:15 anyway.",
			"Additional improvements"
		]
	},
	{
		version: "v2.1.0",
		date: "November 27, 2026",
		category: "Website",
		title: "Blog",
		changes: [
			"Maylan: Added a blog! Posts live at /blog, with search, markdown and per-post link embeds",
			"Maylan: Added a Blog link to the homepage",
			"OT1C, Longley: Contributed (thank you!)"
		]
	},

	{
        version: "v2.0.6",
        date: "November 26, 2026",
        category: "Website",
        title: "Still Another Minor Change",
        changes: [
            "Maylan: Updated 404.html"

        ]
    },
	{
        version: "v2.0.5",
        date: "November 26, 2026",
        category: "Website",
        title: "Minor Changes",
        changes: [
            "Maylan: Updated legal.html a bit",
			"Maylan: Updated 404 fuzzy matching to support a new page"

        ]
    },
	{
        version: "v2.0.4",
        date: "November 24, 2026",
        category: "Website",
        title: "Bug Fix",
        changes: [
            "OT1C: Fixed announcements not disappearing even when closed glitch (super longstanding bug)"

        ]
    },
	{
        version: "v2.0.3",
        date: "November 23, 2026",
        category: "Website",
        title: "CSS Update",
        changes: [
            "Maylan, Longley: Tweaked some CSS"

        ]
    },
	{
        version: "v2.0.2",
        date: "November 23, 2026",
        category: "Website",
        title: "Tool & Some Fixes",
        changes: [
            "Maylan: Added a textbox generator! It's very, almost 1:1 accuracy for OneShot dialogues.",
            "OT1C: Contributed to textbox generator",
            "Maylan: Updated legal.html courtesy of new textbox generator (under Apache 2.0)",
            "Maylan: Updated metatags in homepage",
			"Maylan: Updated some <noscript> UIs"

        ]
    },
	{
		version: "v2.0.1",
		date: "November 17, 2026",
		category: "Website",
		title: "Legal",
		changes: [
			"Maylan: Add a button in the projects panel for the Legal webpage"
		]
	},
	{
		version: "v2.0.0",
		date: "November 16, 2026 2:27 PM",
		category: "Website",
		title: "index.html Overhaul",
		changes: [
			"Maylan: Overhauled how index.html looks!",
			"OT1C & Longley: Contributed"
		]
	},
	{
		version: "v1.0.11",
		date: "November 16, 2026",
		category: "Website",
		title: "Zipping, Optimizations & Fixes",
		changes: [
			"Maylan: Added Download as ZIP to the Audio Index and Graphics Index! Tick the files you want, or download everything at once",
			"Maylan: The homepage now shows the latest changelog entry!",
			"Ot1C: OneMessage now also checks the username message & sprite on the server",
			"Maylan: Static files (audio, graphics, etc.) are now served straight from Cloudflare, so previews and others should load a bit faster",
			"Maylan: Deprecated isthatagubby.html from homepage",
			"Maylan: Updated legal.html a bit"
		]
	},
	//
	{
		version: "v1.0.10",
		date: "November 16, 2026",
		category: "Website",
		title: "Security & Fixes",
		changes: [
			"OT1C: Admin login now has a cooldown after too many wrong passwords",
			"Maylan: The site status is also cached now, so pages should load a little faster!",
			"OT1C: robots.txt and sitemap.xml are no longer sent to [alulaverify]. so search engines can actually crawl them. Oops!",
			"Longley: Fixed OneMessage numbering aswell new messages always get the next number even after old ones get deleted",
			"Longley: The OneMessage wall now only sends whatever the page shows",
			"Longley, OT1C, Maylan: Additional bug fixes & improvements"
		]
	},
	{
		version: "v0.5.5-GA",
		date: "November 13, 2026",
		category: "Project",
		title: "Calamus Toolkit update",
		changes: [
			"This changelog was supposed to be added on Nov 13, but i forgot this page existed. This changelog was added on November 17.",
			"Changed some occurences of Kip to Maylan",
			"Add some faces to some dialogues that didnt have faces",
			"Changed some dialogues",
			"Made powershell window on startup that checks for updates slightly shorter",
		]
	},
	//
	{
		version: "v1.0.9",
		date: "November 12, 2026",
		category: "Website",
		title: "Name Change & some other stuff",
		changes: [
			"All occurences of Nightregion have been changed to Maylan!",
			"Additional bug fixes & improvements"
		]
	},
	{
		version: "[No version tag yet]",
		date: "November 7, 2026",
		category: "Project",
		title: "OnePresence",
		changes: [
			"This changelog was supposed to be added on Nov 7, but i forgot this page existed. This changelog was added on November 17.",
			"Initial commit of OnePresence!"
		]
	},
	{
		version: "v1.0.8",
		date: "September 26, 2026",
		category: "Website",
		title: "Fallback Site",
		changes: [
			"Incase the main site is down (https://maylan.teaa.workers.dev/), you can visit the fallback site at https://frizzy-cmd.github.io/Maylan/",
			"PLEASE keep in mind that this is a FALLBACK site. Some site features such as the One Message page and other stuff are not available due to Cloudflare issues."
		]
	},
	//
	{
		version: "v1.0.7",
		date: "September 21, 2026",
		category: "Website",
		title: "404 page",
		changes: [
			"Added fuzzy matching to the 404 page! If you mistype a url, it'll try to find a close match and suggest it to you.",
		]
	},
	//
	{
		version: "v1.0.6",
		date: "September 18, 2026",
		category: "Website",
		title: "UI & Cedric Reader",
		changes: [
			"Added a warning to enable JavaScript in some pages that depend heavily on JavaScript.",
			"Disabled 1 useless switch status in cedric-reader.js"
		]
	},
	//
	{
		version: "v1.0.5",
		date: "September 17, 2026",
		category: "Website",
		title: "Verification & UI",
		changes: [
			"Added a new proof of work verification system! Inspired by Anubis, It's called [alulaverify] (or) Alula Verification. As you can guess, Alula is the mascot! It'll give you a 24h cookie when you successfully verify.",
			"For the site down page, Fixed UI cramping on smaller laptop screens, also made it scrollable now"

		]
	},
	//
	{
		version: "v1.0.4",
		date: "September 6, 2026",
		category: "Website",
		title: "Accessiblity & Analytics",
		changes: [
			"Added a new field to the Settings page! Focuses on accessiibility.",
			"I can view analytics thru a admin panel. Dont worry, doesnt track individual and doesnt give personal info. just basic website analytics",
            "Deprecated the [Dev] tag in changelog. Go view GitHub repo for more info on updates",

		]
	},
	//
	{
		version: "v1.0.3",
		date: "September 3, 2026 (sept 2 at time of development)",
		category: "Website",
		title: "Diagnostics",
		changes: [
			"Added a diagnostics page to the homepage!",
            "[Dev] Added twm-diagnostics.js in static/js to handle twm-diagnostics.html",

		]
	},
    {
		version: "v1.0.2",
		date: "September 1, 2026",
		category: "Website",
		title: "Changelog",
		changes: [
			"Added changelog.html",
            "Fixed Alula Editor, js script was giving some TypeErrors so i just removed them completely",
            "Fixed a typo in daily-fact.js, line 136: 'orginally' to 'originally'",
            "Slight changes to the homepage (index.html)",
            "Removed Jay's free will.",
            "[Dev] Added changelog.js in static/js to handle changelog.html",
            "[Dev] Updated p-settings-generate.js in static/js to remove some flags that were causing TypeErrors. They werent tested anyway. and probably didnt work",
            "[Dev] Updated daily-fact.js in static/js to fix a typo at line 136",

		]
	},
    //
	{
		version: "v1.0.1",
		date: "August 31, September 1, 2026",
		category: "Website",
		title: "Themes & Settings & Stuff",
		changes: [
			"Added settings.html with wallpapers from the OneShot TWM edition and other settings!",
			"Added a checkbox for the cursor from the OneShot TWM edition. Only works on desktop browsers, and is disabled on mobile devices.",
            "Added about-me.html",
            "Added about-me-specs.html as additional to about-me.html",
            "Lots more of small tweaks, fixes, and updates to the site.",
			"[Dev] Updated theme-switcher.js in static/js to handle new settings.html & such",
			"[Dev] Created settings.js in static/js to handle settings.html",
            "[Dev] Added twmcursor.png in static/img for the cursor",
            "[Dev] Updated styles.css to handle new cursor func",
            "[Dev] Added about-me-scripts-thing in static/js to handle about-me.html",
            "type alula or fish on the homepage and see where it takes you"
		]
	},
    //
	{
		version: "v1.0.0",
		date: "Somewhere in July/June 2026 i think",
		category: "Website",
		title: "Initial release",
		changes: [
			"Init of this website",
		]
	}
];

// {
   //      version: "v2.0.7",
   //      date: "November 26, 2026",
   //      category: "Website",
   //      title: "Domain Change",
   //      changes: [
   //          "Maylan: Officially transitioning to a new domain: maylan.dpdns.org!",
			// "Maylan: All websites made by me, will start with [site].maylan.dpdns.org.",
			// "Maylan: Other existing sites, such as this site, maylan.teaa.workers.dev, will still work, However, it is recommended to use the new dpdns doamin."

   //      ]
   //  },

function escapeHtml(str) {
	if (!str) return '';
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#039;');
}

function renderLst(query, selectedCat) {
	var container = document.getElementById('changelogList');
	var countEl = document.getElementById('changelogCount');
	if (!container) return;

	var cleanQuery = (query || '').toLowerCase().trim();
	var cleanCat = selectedCat || 'ALL';

	var matches = [];
	for (var i = 0; i < WHAT_CHANGED.length; i++) {
		var entry = WHAT_CHANGED[i];
		var matchCat = (cleanCat === 'ALL' || entry.category.toLowerCase() === cleanCat.toLowerCase());

		var textToSearch = (entry.version + ' ' + entry.date + ' ' + entry.title + ' ' + entry.category + ' ' + entry.changes.join(' ')).toLowerCase();
		var matchQuery = (!cleanQuery || textToSearch.indexOf(cleanQuery) !== -1);

		if (matchCat && matchQuery) {
			matches.push(entry);
		}
	}

	if (countEl) countEl.textContent = matches.length;

	if (matches.length === 0) {
		container.innerHTML = '<p style="color: #aaa; text-align: center;">No changelog entries were found with your keywords.</p>';
		return;
	}

	var html = '';
	for (var j = 0; j < matches.length; j++) {
		var item = matches[j];

		html += '<div class="changelog-card">';
		html += '  <div class="changelog-header">';
		html += '    <div>';
		html += '      <span class="ver-tag">' + escapeHtml(item.version) + '</span>';
		html += '      <span class="cat-tag">[' + escapeHtml(item.category) + ']</span>';
		html += '    </div>';
		html += '    <span style="font-size: 11pt; color: #aaa;">' + escapeHtml(item.date) + '</span>';
		html += '  </div>';
		html += '  <div class="changelog-title">' + escapeHtml(item.title) + '</div>';
		html += '  <ul class="changes-list">';

		for (var k = 0; k < item.changes.length; k++) {
			html += '    <li>' + escapeHtml(item.changes[k]) + '</li>';
		}

		html += '  </ul>';
		html += '</div>';
	}

	container.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', function() {
	renderLst('', 'ALL');

	var searchInput = document.getElementById('changelogSearch');
	var categoryFilter = document.getElementById('categoryFilter');

	function updFil() {
		var q = searchInput ? searchInput.value : '';
		var c = categoryFilter ? categoryFilter.value : 'ALL';
		renderLst(q, c);
	}

	if (searchInput) searchInput.addEventListener('input', updFil);
	if (categoryFilter) categoryFilter.addEventListener('change', updFil);
});
