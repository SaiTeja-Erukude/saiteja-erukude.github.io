(async function () {
    const root = document.getElementById("experience-content");
    const { escapeHtml, loadJson, renderError } = window.portfolio;

    function renderTags(items) {
        return items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("");
    }

    function renderRoleHistory(item) {
        if (item.previousRoles?.length) {
            return `<details class="career-history">
                <summary>Earlier roles</summary>
                <dl class="career-history-list">
                    ${item.previousRoles.map((previous) => `<div>
                        <dt>${escapeHtml(previous.role)}</dt>
                        <dd>${escapeHtml(previous.period)}</dd>
                    </div>`).join("")}
                </dl>
            </details>`;
        }

        return item.progression ? `<p class="career-progression">${escapeHtml(item.progression)}</p>` : "";
    }

    function renderOutcomes(outcomes) {
        if (!outcomes?.length) return "";

        function renderOutcome(outcome) {
            const parts = outcome.split(" · ");
            const hasDivider = parts.length > 1;
            const fallback = hasDivider ? null : outcome.match(/^(\S+)\s+(.+)$/);
            const value = hasDivider ? parts[0] : fallback?.[1] || outcome;
            const label = hasDivider ? parts.slice(1).join(" · ") : fallback?.[2] || "";

            return `<span class="experience-outcome">
                <strong>${escapeHtml(value)}</strong>
                ${label ? `<span>${escapeHtml(label)}</span>` : ""}
            </span>`;
        }

        return `<div class="experience-outcomes" aria-label="Selected outcomes">
            ${outcomes.map(renderOutcome).join("")}
        </div>`;
    }

    function renderHighlights(highlights) {
        if (!highlights?.length) return "";

        return `
            <section class="work-highlights" aria-label="Selected impact">
                <p class="work-highlights-eyebrow">Selected areas of impact</p>
                <div class="work-highlights-grid">
                    ${highlights.map((highlight) => `
                        <article class="work-highlight">
                            <h3>${escapeHtml(highlight.title)}</h3>
                            <p class="work-highlight-impact">${escapeHtml(highlight.impact)}</p>
                        </article>
                    `).join("")}
                </div>
            </section>`;
    }

    try {
        const experience = await loadJson("data/experience.json");
        root.innerHTML = `<div class="experience-list">${experience.items.map((item) => `
            <article class="experience-item">
                <div class="experience-rail">
                    <span class="period">${escapeHtml(item.period)}</span>
                    <p class="experience-location"><i class="fas fa-location-dot" aria-hidden="true"></i>${escapeHtml(item.location)}</p>
                </div>
                <div class="experience-details">
                    <h2>${escapeHtml(item.role)}</h2>
                    <p class="organization">${escapeHtml(item.organization)}${item.organizationPeriod ? ` · Company tenure ${escapeHtml(item.organizationPeriod)}` : ""}</p>
                    ${item.previousRoles?.length ? "" : renderRoleHistory(item)}
                    <p class="experience-summary">${escapeHtml(item.summary)}</p>
                    ${renderOutcomes(item.outcomes)}
                    ${item.tags?.length ? `<div class="tag-list">${renderTags(item.tags)}</div>` : ""}
                    ${item.period.toLowerCase().includes("present") ? renderHighlights(item.highlights) : ""}
                    ${item.previousRoles?.length ? renderRoleHistory(item) : ""}
                </div>
            </article>
        `).join("")}</div>
        <section class="education-section" aria-labelledby="education-title">
            <h2 id="education-title" class="experience-section-title">Education</h2>
            <div class="experience-list">
                ${experience.education.map((item) => `
                    <article class="experience-item">
                        <div class="experience-rail">
                            <span class="period">${escapeHtml(item.period)}</span>
                            <p class="experience-location"><i class="fas fa-location-dot" aria-hidden="true"></i>${escapeHtml(item.location)}</p>
                        </div>
                        <div class="experience-details">
                            <h3>${escapeHtml(item.degree)}</h3>
                            <p class="organization">${escapeHtml(item.institution)}</p>
                            <p class="experience-summary">${escapeHtml(item.summary)}</p>
                            ${item.link ? `<p class="education-link"><a href="${escapeHtml(item.link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.link.label)} <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a></p>` : ""}
                        </div>
                    </article>`).join("")}
            </div>
        </section>`;
    } catch (error) {
        renderError(root, "Experience details could not be loaded.");
        console.error(error);
    }
})();
