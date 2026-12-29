(async function () {
    const booksGrid = document.getElementById("books-grid");
    const patentsGrid = document.getElementById("patents-grid");
    const papersGrid = document.getElementById("papers-grid");
    const selectedPapersGrid = document.getElementById("selected-papers");
    const postersGrid = document.getElementById("posters-grid");
    const serviceContent = document.getElementById("service-content");
    const writingGrid = document.getElementById("writing-grid");
    const contents = document.querySelector(".research-contents");
    const { escapeHtml, loadJson, renderError, getResearchCounts } = window.portfolio;

    contents.addEventListener("click", (event) => {
        const link = event.target.closest('a[href^="#"]');
        if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
            contents.open = false;
        }
    });

    function externalAttrs(href) {
        return href && /^https?:\/\//.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
    }

    function renderTags(tags) {
        return tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
    }

    function renderAuthors(authors) {
        const highlightedAuthor = "Sai Teja Erukude";

        return authors
            .split(highlightedAuthor)
            .map(escapeHtml)
            .join(`<strong class="author-self">${highlightedAuthor}</strong>`);
    }

    function renderPatentNumber(value) {
        const number = String(value || "Patent application");
        const match = number.match(/^(.*?)(\d[\d-]*)$/);

        if (!match) return escapeHtml(number);

        return `${escapeHtml(match[1])}<b>${escapeHtml(match[2])}</b>`;
    }

    function renderBook(book) {
        const titleWords = book.title.split(" ").slice(0, 5).join(" ");
        const links = book.links?.length ? book.links : [{ label: book.linkLabel || "View book", href: book.link }];

        return `<article class="book-card content-card">
            <div class="book-copy">
                <h3>${escapeHtml(book.title)}</h3>
                <p class="research-meta">${escapeHtml(book.venue)} - ${escapeHtml(book.year)}</p>
                <p>${escapeHtml(book.description)}</p>
                <div class="publication-tags">${renderTags(book.tags || [])}</div>
                <div class="book-links">${links.map((link) => `<a href="${escapeHtml(link.href)}"${externalAttrs(link.href)}>${escapeHtml(link.label)} <i class="fas fa-arrow-up-right-from-square"></i></a>`).join("")}</div>
            </div>
            <aside class="book-cover" aria-label="Book cover"><span></span><strong>${escapeHtml(titleWords)}</strong><small>${escapeHtml(book.venue)} - ${escapeHtml(book.year)}</small></aside>
        </article>`;
    }

    function renderPatent(patent) {
        return `<article class="patent-card content-card">
            <div class="patent-body">
                <h3>${escapeHtml(patent.title)}</h3>
                ${patent.priorityDate ? `<p class="patent-reference">Priority date: ${escapeHtml(patent.priorityDate)}</p>` : ""}
                ${patent.description ? `<p>${escapeHtml(patent.description)}</p>` : ""}
                <div class="publication-tags">${renderTags(patent.tags || [])}</div>
                ${patent.link ? `<div class="patent-actions"><a class="publication-action" href="${escapeHtml(patent.link)}"${externalAttrs(patent.link)}>View record <i class="fas fa-arrow-up-right-from-square"></i></a></div>` : ""}
            </div>
            <aside class="patent-visual" aria-label="Patent details">
                <span>IPO</span>
                <strong>${escapeHtml(patent.year || "--")}</strong>
                <p class="patent-application">${renderPatentNumber(patent.number)}</p>
                <small>${escapeHtml(patent.status || patent.venue || "Patent record")}</small>
            </aside>
        </article>`;
    }

    const authorsByTitle = {
        "Hybrid Vulnerability Discovery in the Wild: Automated Screening, Fine-Tuned LLMs, and Four Published CVEs": "Sai Teja Erukude, Lior Shamir",
        "Amplifying the imaging power of digital sky surveys with space telescopes data and generative AI": "Sai Teja Erukude, Lior Shamir",
        "AI-Driven Cybersecurity Threats: A Survey of Emerging Risks and Defensive Strategies": "Sai Teja Erukude, Viswa Chaitanya Marella, Suhasnadh Reddy Veluru",
        "CornViT: A Multi-Stage Convolutional Vision Transformer Framework for Hierarchical Corn Kernel Analysis": "Sai Teja Erukude, Jane Mascarenhas, Lior Shamir",
        "Galaxy Image Simplification Using Generative AI": "Sai Teja Erukude, Lior Shamir",
        "From ARIMA to Attention: Power Load Forecasting Using Temporal Deep Learning": "Suhasnadh Reddy Veluru, Sai Teja Erukude, Viswa Chaitanya Marella",
        "Multimodal Detection of Fake Reviews using BERT and ResNet-50": "Suhasnadh Reddy Veluru, Sai Teja Erukude, Viswa Chaitanya Marella",
        "FedOnco-Bench: A Reproducible Benchmark for Privacy-Aware Federated Tumor Segmentation with Synthetic CT Data": "Viswa Chaitanya Marella, Suhasnadh Reddy Veluru, Sai Teja Erukude",
        "Explainable Deep Learning in Medical Imaging: Brain Tumor and Pneumonia Detection": "Sai Teja Erukude, Viswa Chaitanya Marella, Suhasnadh Reddy Veluru",
        "Wavelet-based GAN Fingerprint Detection using ResNet50": "Sai Teja Erukude, Suhasnadh Reddy Veluru, Viswa Chaitanya Marella",
        "Fourier-Based GAN Fingerprint Detection Using ResNet50": "Sai Teja Erukude, Viswa Chaitanya Marella, Suhasnadh Reddy Veluru",
        "Explainable Identification of Similarities Between Entities for Discovery in Large Text": "Akhil Joshi, Sai Teja Erukude, Lior Shamir",
        "Identifying Bias in Deep Neural Networks Using Image Transforms": "Sai Teja Erukude, Akhil Joshi, Lior Shamir",
        "Identifying bias in CNN image classification using image scrambling and transforms": "Sai Teja Erukude"
    };

    const figuresByTitle = {
        "Hybrid Vulnerability Discovery in the Wild: Automated Screening, Fine-Tuned LLMs, and Four Published CVEs": "images/research/hybrid-vulnerability.png",
        "Amplifying the imaging power of digital sky surveys with space telescopes data and generative AI": "images/research/galxy-amplification.jpg",
        "AI-Driven Cybersecurity Threats: A Survey of Emerging Risks and Defensive Strategies": "images/research/ai-cybersecurity-deepfake-categories.png",
        "CornViT: A Multi-Stage Convolutional Vision Transformer Framework for Hierarchical Corn Kernel Analysis": "images/research/cornvit-pipeline.png",
        "Galaxy Image Simplification Using Generative AI": "images/research/galaxy-skeletonization.jpg",
        "Multimodal Detection of Fake Reviews using BERT and ResNet-50": "images/research/fake-reviews-flow.png",
        "FedOnco-Bench: A Reproducible Benchmark for Privacy-Aware Federated Tumor Segmentation with Synthetic CT Data": "images/research/fedonco-segmentation.jpg",
        "Explainable Deep Learning in Medical Imaging: Brain Tumor and Pneumonia Detection": "images/research/medical-imaging-brain-tumor.jpg",
        "Wavelet-based GAN Fingerprint Detection using ResNet50": "images/research/wavelet-gan-fingerprints.jpg",
        "Fourier-Based GAN Fingerprint Detection Using ResNet50": "images/research/fourier-gan-methodology.jpg",
        "Explainable Identification of Similarities Between Entities for Discovery in Large Text": "images/research/text-similarity.png",
        "Identifying Bias in Deep Neural Networks Using Image Transforms": "images/research/bias-image-transforms-wavelet.png",
        "Identifying bias in CNN image classification using image scrambling and transforms": "images/research/thesis.png"
    };

    function publicationType(category) {
        return ({ journal: "Journal article", conference: "Conference paper", thesis: "Master's thesis" })[category] || "Research work";
    }

    function renderSelectedPaper(paper) {
        return `<article class="research-info-card content-card">
            <h3>${escapeHtml(paper.title)}</h3>
            <p>${escapeHtml(paper.venue)} · ${escapeHtml(paper.year)}</p>
            <a class="publication-action secondary" href="${escapeHtml(paper.link)}"${externalAttrs(paper.link)}>Read paper <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
        </article>`;
    }

    function renderPaper(paper, index) {
        const authors = authorsByTitle[paper.title] || "Sai Teja Erukude";
        const figure = figuresByTitle[paper.title];
        const paperAction = paper.disabled || !paper.link
            ? `<span class="publication-action disabled">${paper.venue === "Review in progress" ? "In review" : "Record pending"}</span>`
            : `<a class="publication-action" href="${escapeHtml(paper.link)}"${externalAttrs(paper.link)}>Paper <i class="fas fa-arrow-up-right-from-square"></i></a>`;
        const scholarAction = paper.scholarLink ? `<a class="publication-action secondary" href="${escapeHtml(paper.scholarLink)}"${externalAttrs(paper.scholarLink)}>Scholar <i class="fas fa-arrow-up-right-from-square"></i></a>` : "";

        return `<article class="publication-card content-card${paper.disabled ? " is-pending" : ""}">
            <div class="publication-copy">
                <p class="publication-type">${escapeHtml(publicationType(paper.category))}</p>
                <h3>${escapeHtml(paper.title)}</h3>
                <p class="publication-authors">${renderAuthors(authors)}</p>
                <p class="publication-citation">${escapeHtml(paper.venue)} - ${escapeHtml(paper.year)}</p>
                <p class="publication-summary">${escapeHtml(paper.description)}</p>
                <div class="publication-actions">${paperAction}${scholarAction}</div>
            </div>
            <aside class="publication-visual${figure ? " has-figure" : ""}">
                ${figure ? `<img class="publication-figure" src="${escapeHtml(figure)}" alt="Figure from ${escapeHtml(paper.title)}" loading="lazy">` : `
                    <span class="visual-index">${String(index + 1).padStart(2, "0")}</span>
                    <span class="visual-label">${escapeHtml((paper.tags || ["Research"])[0])}</span>
                    <span class="visual-orbit"></span>
                    <span class="visual-orbit visual-orbit-secondary"></span>`}
            </aside>
        </article>`;
    }

    function renderPoster(poster) {
        return `<article class="publication-card content-card poster-card">
            <div class="publication-copy">
                <h3>${escapeHtml(poster.title)}</h3>
                <p class="publication-authors">${renderAuthors(poster.authors || "Sai Teja Erukude")}</p>
                <p class="publication-citation">${escapeHtml(poster.venue)} - ${escapeHtml(poster.year)}</p>
                <p class="publication-summary">${escapeHtml(poster.description)}</p>
                <div class="publication-actions"><a class="publication-action" href="${escapeHtml(poster.link)}"${externalAttrs(poster.link)}>${escapeHtml(poster.linkLabel || "View poster")} <i class="fas fa-arrow-up-right-from-square"></i></a></div>
            </div>
            <aside class="publication-visual has-figure" aria-label="Poster presentation photograph">
                <img class="publication-figure" src="${escapeHtml(poster.image)}" alt="${escapeHtml(poster.imageAlt || `Poster for ${poster.title}`)}" loading="lazy" decoding="async">
            </aside>
        </article>`;
    }

    async function renderResearchProfile() {
        try {
            const { researchProfile: profile } = await loadJson("data/profile.json");
            const service = profile.service;
            document.getElementById("service-date").textContent = profile.asOf;
            serviceContent.innerHTML = `
                <article class="research-info-card content-card">
                    <dl class="service-metrics">
                        <div><dt>Peer-review rounds</dt><dd>${escapeHtml(service.reviewRounds)}</dd></div>
                        <div><dt>Unique manuscripts</dt><dd>${escapeHtml(service.manuscripts)}</dd></div>
                        <div><dt>Journals</dt><dd>${escapeHtml(service.journals)}</dd></div>
                        <div><dt>Conferences</dt><dd>${escapeHtml(service.conferences)}</dd></div>
                        <div><dt>Hackathons judged</dt><dd>${escapeHtml(service.hackathonsJudged)}</dd></div>
                    </dl>
                    <p>Scientific peer review includes ${escapeHtml(service.journalNames.join(", "))}. I have completed ${escapeHtml(service.appliedSoftComputingReviews)} reviews for Applied Soft Computing through repeated editorial invitations, evaluating originality, methodology, experimental evidence, and technical soundness.</p>
                    <a class="publication-action secondary" href="${escapeHtml(service.profileUrl)}"${externalAttrs(service.profileUrl)}>Web of Science reviewer profile <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                </article>`;
            writingGrid.innerHTML = profile.writing.map((item) => `
                <article class="research-info-card content-card">
                    <h3>${escapeHtml(item.title)}</h3>
                    <p>${escapeHtml(item.description)}</p>
                    <a class="publication-action secondary" href="${escapeHtml(item.href)}"${externalAttrs(item.href)}>${escapeHtml(item.linkLabel)} <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                </article>`).join("");
        } catch (error) {
            renderError(serviceContent, "Professional service details could not be loaded.");
            renderError(writingGrid, "Technical writing details could not be loaded.");
            console.error(error);
        }
    }

    const profilePromise = renderResearchProfile();
    try {
        const records = await loadJson("data/research.json");
        const counts = getResearchCounts(records);
        const books = records.filter((item) => item.category === "book");
        const patents = records.filter((item) => item.category === "patent");
        const papers = records.filter((item) => ["journal", "conference", "thesis"].includes(item.category));
        const selectedPapers = papers.filter((item) => item.featured && item.link && !item.disabled);
        const posters = records.filter((item) => item.category === "poster");
        const firstAuthorCount = papers.filter((item) =>
            item.category !== "thesis" && authorsByTitle[item.title]?.split(", ")[0] === "Sai Teja Erukude"
        ).length;

        document.getElementById("research-summary").textContent = `${counts.publications} scholarly publications, including ${firstAuthorCount} as first author, and research in trustworthy AI, cybersecurity, model reliability, and explainability.`;
        document.getElementById("books-count").textContent = `${books.length} published`;
        document.getElementById("patents-count").textContent = patents.length ? `${patents.length} on record` : "Patent record";
        document.getElementById("papers-count").textContent = `${counts.journals} journal articles · ${counts.conferences} conference papers · ${counts.theses} ${counts.theses === 1 ? "thesis" : "theses"}`;
        document.getElementById("posters-count").textContent = `${posters.length} presented`;
        selectedPapersGrid.innerHTML = selectedPapers.map(renderSelectedPaper).join("");
        selectedPapersGrid.closest("section").hidden = !selectedPapers.length;
        contents.querySelector('a[href="#selected-papers-title"]').closest("li").hidden = !selectedPapers.length;
        booksGrid.innerHTML = books.length ? books.map(renderBook).join("") : '<p class="disclosures-empty">Published books will appear here.</p>';
        patentsGrid.innerHTML = patents.length ? patents.map(renderPatent).join("") : '<article class="patent-card content-card patent-placeholder"><div class="patent-body"><p class="publication-type">Patent</p><h3>Patent details coming soon.</h3><p>This space is reserved for the title, filing number, status, and official record.</p></div><aside class="patent-visual"><span>IPO</span><strong>--</strong><small>Patent record</small></aside></article>';
        papersGrid.innerHTML = papers.map(renderPaper).join("");
        postersGrid.innerHTML = posters.length ? posters.map(renderPoster).join("") : '<p class="disclosures-empty">Poster presentations will appear here.</p>';
    } catch (error) {
        renderError(selectedPapersGrid, "Selected papers could not be loaded.");
        renderError(booksGrid, "Research records could not be loaded.");
        renderError(patentsGrid, "Patent records could not be loaded.");
        renderError(papersGrid, "Publications could not be loaded.");
        renderError(postersGrid, "Poster records could not be loaded.");
        console.error(error);
    }
    await profilePromise;

    const target = document.getElementById(window.location.hash.slice(1));
    if (target?.matches(".research-medium-heading h2")) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
    }
})();
