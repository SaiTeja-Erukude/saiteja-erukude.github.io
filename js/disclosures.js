(async function () {
    const root = document.getElementById("disclosures-grid");
    const metricsRoot = document.getElementById("disclosure-metrics");
    const { escapeHtml, loadJson, renderError } = window.portfolio;

    function hasReleasedFix(item) {
        return typeof item.fixed === "string" && Boolean(item.fixed.trim());
    }

    function renderMetrics(disclosures) {
        const cves = [...new Map(disclosures.map((item) => [item.cve, item])).values()];
        const patched = cves.filter(hasReleasedFix);
        const packages = new Map(cves
            .filter((item) => item.downloads?.url)
            .map((item) => [item.downloads.url, item.downloads.value]));
        const units = { K: 1e3, M: 1e6, B: 1e9 };
        let totalDownloads = 0;
        for (const value of packages.values()) {
            const match = String(value).trim().match(/^(\d+(?:\.\d+)?)\s*([KMB])?$/i);
            if (match) totalDownloads += Number(match[1]) * (units[match[2]?.toUpperCase()] || 1);
        }

        const compactNumber = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 0 });
        const metrics = [
            { label: "Published CVEs", value: cves.length, kind: "total" },
            { label: "Critical", value: cves.filter((item) => item.severity.toLowerCase() === "critical").length, kind: "critical" },
            { label: "High", value: cves.filter((item) => item.severity.toLowerCase() === "high").length, kind: "high" },
            { label: "Patched", value: `${patched.length}/${cves.length}`, kind: "patched" },
            { label: "Upstream fixes authored", value: patched.filter((item) => item.authoredFix).length, kind: "patched" },
            { label: "Package downloads", value: `≈${compactNumber.format(totalDownloads)}`, kind: "downloads" }
        ];

        metricsRoot.innerHTML = metrics.map(({ label, value, kind }) => `
            <div class="disclosure-metric disclosure-metric-${kind}"><dt>${label}</dt><dd>${value}</dd></div>`).join("");
        metricsRoot.hidden = false;
    }

    function renderReference(reference, label = reference.label) {
        const external = /^https?:\/\//i.test(reference.url);
        return `<a href="${escapeHtml(reference.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>
            <span>${escapeHtml(label)}</span>${external ? '<span class="external-arrow" aria-hidden="true">↗</span>' : ""}
        </a>`;
    }

    function getReferences(item) {
        return (item.references?.length ? item.references : [
            { label: "NVD", url: `https://nvd.nist.gov/vuln/detail/${item.cve}` },
            { label: "CVE.org record", url: item.cveUrl },
            { label: "PoC repository", url: item.pocUrl }
        ]).filter((reference) => reference.url);
    }

    function getAdvisory(references) {
        return references.find((reference) => reference.label === "GitHub advisory")
            || references.find((reference) => /\badvisory\b/i.test(reference.label))
            || references.find((reference) => reference.label === "CVE.org record" || reference.label === "NVD");
    }

    function getPublishedTime(item) {
        const time = Date.parse(item.published || "");
        return Number.isNaN(time) ? 0 : time;
    }

    function renderFacts(item) {
        const facts = item.facts?.length ? item.facts : [
            { label: "Weakness", value: item.cwe },
            { label: "Affected versions", value: item.affected },
            { label: "Fix status", value: item.fixed || item.fixedMetric },
            { label: "CVSS score", value: item.cvss },
            { label: "PyPI downloads", value: item.downloads ? `${item.downloads.value} all-time` : "" }
        ];

        return `<dl class="disclosure-facts">${facts.filter((fact) => fact.value).map((fact) => `
            <div><dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`).join("")}</dl>`;
    }

    function renderSources(references) {
        return `<ul class="disclosure-source-list">${references.map((reference) => `<li>${renderReference(reference)}</li>`).join("")}</ul>`;
    }

    function renderDetails(item) {
        const notes = item.details || [];
        const remediation = notes.find((note) => note.label === "Remediation")?.value;
        const impact = notes.find((note) => note.label === "Impact")?.value;
        const technicalNotes = notes.filter((note) => note.label !== "Remediation" && note.label !== "Impact");
        const references = getReferences(item);
        const advisory = getAdvisory(references);
        const fixes = references.filter((reference) => /^(Proposed fix pull request|Fix pull request|Patch commit)\b/i.test(reference.label));
        const releases = references.filter((reference) => /^(Release notes|Stable release|Prerelease)\b/i.test(reference.label));
        const primaryReferences = [...new Set([advisory, ...fixes, ...releases].filter(Boolean))];
        const otherReferences = references.filter((reference) => !primaryReferences.includes(reference));
        const actionLinks = [releases[0], fixes[0]].filter(Boolean);
        const patched = hasReleasedFix(item);
        const affected = item.affectedMetric || item.affected;

        return `
            <div class="disclosure-panel-header">
                <div>
                    <p class="disclosure-panel-id">${escapeHtml(item.cve)}</p>
                    <h2 id="disclosure-panel-title">${escapeHtml(item.title)}</h2>
                    ${item.published ? `<p class="disclosure-dates">Published ${escapeHtml(item.published)}${item.updated ? ` · Updated ${escapeHtml(item.updated)}` : ""}</p>` : ""}
                </div>
                <button class="disclosure-close" type="button" aria-label="Close details">Close</button>
            </div>
            <div class="disclosure-panel-body">
                <div class="disclosure-panel-guide">
                    <section class="disclosure-remediation">
                        <h3>What to do</h3>
                        <p class="disclosure-panel-status">${patched ? `<strong>Fixed in ${escapeHtml(item.fixed)}</strong>` : `<strong class="disclosure-pending">${escapeHtml(item.fixedMetric || "Awaiting a fix")}</strong>`}</p>
                        ${remediation ? `<p>${escapeHtml(remediation)}</p>` : ""}
                        ${actionLinks.length ? `<p class="disclosure-panel-links">
                            ${actionLinks.map((reference) => renderReference(reference)).join("")}
                            ${item.authoredFix && patched ? '<span class="fix-credit">Upstream fix authored</span>' : ""}
                        </p>` : ""}
                    </section>
                    <section class="disclosure-panel-impact">
                        <h3>Impact</h3>
                        ${item.description || impact ? `<p>${escapeHtml(item.description || impact)}</p>` : ""}
                        ${affected ? `<p><strong>Affected versions</strong> ${escapeHtml(affected)}</p>` : ""}
                    </section>
                    <details class="disclosure-technical">
                        <summary>Technical details</summary>
                        ${renderFacts(item)}
                        ${item.downloads ? '<p class="disclosure-dates">Package downloads measure software distribution. Individual user and vulnerable installation counts are unknown.</p>' : ""}
                        ${impact && item.description ? `<p class="disclosure-technical-impact"><strong>Technical impact</strong> ${escapeHtml(impact)}</p>` : ""}
                        ${technicalNotes.length ? `<dl class="disclosure-technical-notes">${technicalNotes.map((note) => `
                            <div><dt>${escapeHtml(note.label)}</dt><dd>${note.code ? `<code>${escapeHtml(note.value)}</code>` : escapeHtml(note.value)}</dd></div>`).join("")}</dl>` : ""}
                    </details>
                </div>
                ${references.length || item.mediaCoverageId ? `<section class="disclosure-references">
                    <h3>References</h3>
                    ${primaryReferences.length ? renderSources(primaryReferences) : ""}
                    ${item.mediaCoverageId ? `<p class="disclosure-media-link"><a href="#${escapeHtml(item.mediaCoverageId)}">Media coverage <span aria-hidden="true">↓</span></a></p>` : ""}
                    ${otherReferences.length ? `<details class="disclosure-other-sources">
                        <summary>More references (${otherReferences.length})</summary>
                        ${renderSources(otherReferences)}
                    </details>` : ""}
                </section>` : ""}
            </div>`;
    }

    function renderDisclosure(item) {
        const cve = escapeHtml(item.cve);
        const facts = item.facts || [];
        const packageName = facts.find((fact) => fact.label === "Product")?.value?.replace(/\s*\(Python\s*-\s*PyPI\)$/, "") || item.title;
        const scoreText = facts.find((fact) => /^(CVSS score|CNA \/ Score)$/.test(fact.label))?.value || item.cvss;
        const score = String(scoreText).match(/(\d+(?:\.\d+)?)\s*\(CVSS\s+3\.1\)/);
        const primaryScore = Number(score?.[1]);
        const patched = hasReleasedFix(item);
        const fixedVersion = item.fixedMetric?.replaceAll("; ", " and ") || item.fixed;
        const downloads = item.downloads;
        const downloadCount = String(downloads?.value ?? "").trim();

        return `<article class="disclosure-card content-card" id="${cve}" aria-labelledby="${cve}-title">
            <div class="disclosure-main">
                <h2 id="${cve}-title">${escapeHtml(packageName)}</h2>
                <div class="disclosure-meta">
                    <a class="disclosure-id" href="#${cve}" aria-label="${cve} permalink">${cve}</a>
                    <span class="severity severity-${escapeHtml(item.severity.toLowerCase())}">${escapeHtml(item.severity)}</span>
                    ${primaryScore <= 10 ? `<span>${primaryScore.toFixed(1)} CVSS v3.1</span>` : ""}
                </div>
                <p class="disclosure-description">${escapeHtml(item.summary || item.description)}</p>
            </div>
            <dl class="disclosure-versions">
                <div><dt>Affected</dt> <dd>${escapeHtml(item.affectedMetric || item.affected)}</dd></div>
                <div>
                    <dt>${patched ? "Fixed in" : "Fix status"}</dt>
                    <dd${patched ? "" : ' class="disclosure-pending"'}>
                        ${escapeHtml(patched ? fixedVersion : item.fixedMetric || "Awaiting a fix")}
                        ${patched && item.authoredFix ? '<span class="fix-credit">Fix authored</span>' : ""}
                    </dd>
                </div>
            </dl>
            <div class="disclosure-actions">
                <button type="button" class="disclosure-toggle" aria-expanded="false" aria-controls="disclosure-detail-panel">Details</button>
                ${downloadCount ? `<p class="disclosure-downloads">
                    <strong>${escapeHtml(downloadCount)}</strong>
                    <span>${escapeHtml(downloads.label || "PyPI downloads")}</span>
                </p>` : ""}
            </div>
        </article>`;
    }

    try {
        const disclosures = await loadJson("data/disclosures.json");
        renderMetrics(disclosures);

        if (!disclosures.length) {
            root.innerHTML = '<p class="disclosures-empty">Security disclosures will be added here.</p>';
            return;
        }

        const sortedDisclosures = [...disclosures].sort((a, b) => getPublishedTime(b) - getPublishedTime(a));
        root.innerHTML = `<div class="disclosures-list">
            ${sortedDisclosures.map(renderDisclosure).join("")}
            <section class="disclosure-details" id="disclosure-detail-panel" aria-labelledby="disclosure-panel-title" tabindex="-1" hidden></section>
        </div>`;

        const list = root.firstElementChild;
        const cards = [...list.querySelectorAll(".disclosure-card")];
        const panel = list.lastElementChild;
        let selectedCard;

        function placePanel() {
            if (!selectedCard) return;

            const columns = Number(getComputedStyle(list).getPropertyValue("--disclosure-columns"));
            const selectedIndex = cards.indexOf(selectedCard);
            const rowEnd = Math.min(Math.ceil((selectedIndex + 1) / columns) * columns, cards.length) - 1;
            const lastCardInRow = cards[rowEnd];
            if (panel.previousElementSibling === lastCardInRow) return;

            const focused = document.activeElement;
            lastCardInRow.after(panel);
            if (panel.contains(focused)) focused.focus({ preventScroll: true });
        }

        function showDetails(card) {
            if (selectedCard === card) return;

            selectedCard?.querySelector(".disclosure-toggle").setAttribute("aria-expanded", "false");
            selectedCard = card;
            const item = sortedDisclosures[cards.indexOf(card)];
            panel.innerHTML = renderDetails(item);
            placePanel();
            panel.hidden = false;
            card.querySelector(".disclosure-toggle").setAttribute("aria-expanded", "true");
        }

        function closeDetails(restoreFocus = false) {
            if (!selectedCard) return;

            const card = selectedCard;
            const button = card.querySelector(".disclosure-toggle");
            button.setAttribute("aria-expanded", "false");
            panel.hidden = true;
            selectedCard = undefined;

            if (restoreFocus) {
                button.focus({ preventScroll: true });
                card.scrollIntoView({ block: "nearest", behavior: "instant" });
            }
        }

        function openLinkedDisclosure() {
            const hash = window.location.hash;
            if (!hash) {
                closeDetails();
                return;
            }

            const card = document.getElementById(hash.slice(1));
            if (!cards.includes(card)) return;

            showDetails(card);
            card.scrollIntoView({ block: "start", behavior: "instant" });
        }

        root.addEventListener("click", (event) => {
            if (event.target.closest(".disclosure-close")) {
                closeDetails(true);
                return;
            }

            const button = event.target.closest(".disclosure-toggle");
            if (!button) return;

            const card = button.closest(".disclosure-card");
            if (selectedCard === card) {
                closeDetails();
            } else {
                showDetails(card);
                panel.focus({ preventScroll: true });
                panel.scrollIntoView({ block: "nearest", behavior: "instant" });
            }
        });
        document.addEventListener("click", (event) => {
            const link = event.target.closest('a[href^="#"]');
            if (link?.hash === window.location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                openLinkedDisclosure();
            }
        });
        window.addEventListener("hashchange", openLinkedDisclosure);
        window.addEventListener("resize", placePanel);
        openLinkedDisclosure();
    } catch (error) {
        metricsRoot.hidden = true;
        renderError(root, "Security disclosures could not be loaded.");
        console.error(error);
    }
})();
