window.HELP_IMPROVE_VIDEOJS = false;

const attentionGifGroups = [
    { id: 'motionformer-k400', model: 'motionformer', pretrain: 'k400', label: 'MotionFormer / Kinetics-400' },
    { id: 'motionformer-k600', model: 'motionformer', pretrain: 'k600', label: 'MotionFormer / Kinetics-600' },
    { id: 'motionformer-ssv2', model: 'motionformer', pretrain: 'ssv2', label: 'MotionFormer / Something-Something V2' },
    { id: 'motionformer-ek', model: 'motionformer', pretrain: 'ek', label: 'MotionFormer / EPIC-KITCHENS-100' },
    { id: 'timesformer-k400', model: 'timesformer', pretrain: 'k400', label: 'TimeSformer / Kinetics-400' },
    { id: 'timesformer-k600', model: 'timesformer', pretrain: 'k600', label: 'TimeSformer / Kinetics-600' },
    { id: 'timesformer-ssv2', model: 'timesformer', pretrain: 'ssv2', label: 'TimeSformer / Something-Something V2' },
    { id: 'videomae-k400', model: 'videomae', pretrain: 'k400', label: 'VideoMAE / Kinetics-400' },
    { id: 'videomae-ssv2', model: 'videomae', pretrain: 'ssv2', label: 'VideoMAE / Something-Something V2' },
];

const attentionVideos = [
    { id: 'matcha', label: 'matcha' },
    { id: 'kitchen', label: 'kitchen' },
    { id: 'pour', label: 'pour' },
    { id: 'write', label: 'write' },
    { id: 'instrument', label: 'instrument' },
];

const attentionBlockCount = 12;

function blockGifPath(group, video, blockIndex) {
    const blockName = `block${String(blockIndex).padStart(2, '0')}.gif`;
    return `static/images/gifs/${group.model}/${group.pretrain}/${video.id}/${blockName}`;
}

function createGifCard(group, video, blockIndex) {
    const card = document.createElement('div');
    card.className = 'gif-card';

    const blockNumber = blockIndex + 1;
    const image = document.createElement('img');
    image.src = blockGifPath(group, video, blockIndex);
    image.alt = `${group.label} ${video.label} video block ${blockNumber} attention GIF`;
    image.loading = 'lazy';

    const copy = document.createElement('div');
    copy.className = 'gif-copy';

    const title = document.createElement('h3');
    title.textContent = `Block ${blockNumber}`;

    copy.appendChild(title);
    card.appendChild(image);
    card.appendChild(copy);
    return card;
}

function renderBlockGrid(container, group, video) {
    if (!container || !group || !video) return;
    container.innerHTML = '';
    for (let blockIndex = 0; blockIndex < attentionBlockCount; blockIndex += 1) {
        container.appendChild(createGifCard(group, video, blockIndex));
    }
}

function setupAttentionPlayground() {
    document.querySelectorAll('[data-block-grid]').forEach(grid => {
        const group = attentionGifGroups.find(candidate => candidate.id === grid.dataset.blockGrid);
        const video = attentionVideos.find(candidate => candidate.id === grid.dataset.video);
        renderBlockGrid(grid, group, video);
    });

    const selectA = document.getElementById('compare-a');
    const selectB = document.getElementById('compare-b');
    const videoSelectA = document.getElementById('video-a');
    const videoSelectB = document.getElementById('video-b');
    const gridA = document.getElementById('compare-a-grid');
    const gridB = document.getElementById('compare-b-grid');
    const titleA = document.getElementById('compare-a-title');
    const titleB = document.getElementById('compare-b-title');

    if (!selectA || !selectB || !videoSelectA || !videoSelectB || !gridA || !gridB || !titleA || !titleB) return;

    attentionGifGroups.forEach(group => {
        const optionA = document.createElement('option');
        optionA.value = group.id;
        optionA.textContent = group.label;
        selectA.appendChild(optionA);

        const optionB = document.createElement('option');
        optionB.value = group.id;
        optionB.textContent = group.label;
        selectB.appendChild(optionB);
    });

    attentionVideos.forEach(video => {
        const optionA = document.createElement('option');
        optionA.value = video.id;
        optionA.textContent = video.label;
        videoSelectA.appendChild(optionA);

        const optionB = document.createElement('option');
        optionB.value = video.id;
        optionB.textContent = video.label;
        videoSelectB.appendChild(optionB);
    });

    selectA.value = 'motionformer-k600';
    selectB.value = 'motionformer-ssv2';
    videoSelectA.value = 'instrument';
    videoSelectB.value = 'instrument';

    function updateComparison() {
        const groupA = attentionGifGroups.find(group => group.id === selectA.value);
        const groupB = attentionGifGroups.find(group => group.id === selectB.value);
        const videoA = attentionVideos.find(video => video.id === videoSelectA.value);
        const videoB = attentionVideos.find(video => video.id === videoSelectB.value);
        titleA.textContent = groupA && videoA ? `${groupA.label} / ${videoA.label}` : '';
        titleB.textContent = groupB && videoB ? `${groupB.label} / ${videoB.label}` : '';
        renderBlockGrid(gridA, groupA, videoA);
        renderBlockGrid(gridB, groupB, videoB);
    }

    selectA.addEventListener('change', updateComparison);
    selectB.addEventListener('change', updateComparison);
    videoSelectA.addEventListener('change', updateComparison);
    videoSelectB.addEventListener('change', updateComparison);
    updateComparison();
}

/* Full-size figure preview. Native <dialog> gives Esc, focus trap and
 * backdrop for free, so this only wires up the content. */
function setupFigureLightbox() {
    const dialog = document.getElementById('lightbox');
    const image = document.getElementById('lightbox-image');
    const title = document.getElementById('lightbox-title');
    const text = document.getElementById('lightbox-text');
    if (!dialog || !image || !title || !text) return;

    document.querySelectorAll('.figure-grid .figure-card').forEach(card => {
        const thumb = card.querySelector('img');
        if (!thumb) return;
        thumb.tabIndex = 0;
        thumb.setAttribute('role', 'button');
        thumb.setAttribute('aria-label', `Enlarge figure: ${card.querySelector('h3')?.textContent || ''}`);

        function open() {
            image.src = thumb.src;
            image.alt = thumb.alt;
            title.textContent = card.querySelector('h3')?.textContent || '';
            text.textContent = card.querySelector('.figure-copy p')?.textContent || '';
            dialog.showModal();
        }

        thumb.addEventListener('click', open);
        thumb.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                open();
            }
        });
    });

    // Click the backdrop (anything that is not the image or caption) to close.
    dialog.addEventListener('click', event => {
        if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
    dialog.addEventListener('close', () => { image.src = ''; });
}

/* Matched comparisons. Values, codes and pretraining labels as in the
 * matched-comparisons table and section of the paper. */

const matchedCases = {
    case3: {
        title: 'One model, three benchmarks',
        lead: 'V-JEPA 2 reports all three in a single publication under a frozen encoder with an attentive probe, so the representation itself is held fixed and only the benchmark changes.',
        rows: [
            { label: 'Diving48', code: 'high motion magnitude, fine-grained', value: 90.2, tone: 'high' },
            { label: 'Kinetics-400', code: 'medium magnitude, no fine-grained dependence', value: 87.3, tone: 'mid' },
            { label: 'Something-Something V2', code: 'low magnitude, object-centric, object-object relations', value: 77.3, tone: 'low' }
        ],
        takeaway: '<strong>Difficulty does not increase with motion magnitude</strong>: the benchmark with the lowest magnitude is the hardest of the three. Fine-grained dependence alone does not order it either, since Diving48 has it and scores highest. Difficulty tracks the object-centric and relational variables, which is why the paper codes them separately.',
        confound: 'Frame and view counts differ per benchmark: 32 frames and 4 &times; 3 views on Diving48, 16 frames and 8 &times; 3 on Kinetics-400, 16 frames and 2 &times; 3 on Something-Something V2.'
    },
    case1: {
        title: 'Six models, the same two benchmarks',
        lead: 'Six models that each report both Kinetics-400 and Something-Something V2 within a single publication. Kinetics-400 accuracy rises from 81.1 to 87.4 as pretraining moves from supervised ImageNet-21k to masked and joint-embedding self-supervision.',
        pairs: [
            { label: 'Motionformer', pre: 'IN-21k (+K400)', a: 81.1, b: 68.1 },
            { label: 'Swin', pre: 'IN-21k', a: 84.9, b: 69.6 },
            { label: 'MViTv2', pre: 'IN-21k', a: 86.1, b: 73.3 },
            { label: 'MaskFeat', pre: 'SSL K400/K600', a: 87.0, b: 75.0 },
            { label: 'VideoMAE', pre: 'SSL target set', a: 87.4, b: 75.4 },
            { label: 'V-JEPA 2', pre: 'SSL VideoMix22M', a: 87.3, b: 77.3 }
        ],
        takeaway: 'The gap to Something-Something V2 <strong>stays between 10.0 and 15.3 points throughout</strong>. A difference that persists across supervised transformers, masked autoencoders and joint-embedding encoders is more plausibly a property of what the two benchmarks require than of any one architectural family.',
        confound: 'Frame and view counts differ per benchmark within each publication. Motionformer, for example, uses 10 temporal clips and 3 crops on Kinetics-400 but a single clip with 3 crops on Something-Something V2.'
    },
    case2: {
        title: 'One benchmark, four pretraining regimes',
        lead: 'Kinetics-400 alone, from supervised pretraining to masked self-supervision to large-scale multimodal pretraining.',
        rows: [
            { label: 'RGB-I3D', code: 'IN-1k + K400, supervised', value: 71.1, tone: 'mid' },
            { label: 'VideoMAE', code: 'SSL on K400, no labels', value: 87.4, tone: 'mid' },
            { label: 'VideoMAE V2', code: 'SSL on 1.35M clips, then K710', value: 90.0, tone: 'mid' },
            { label: 'InternVideo2', code: 'SSL K-Mash + multimodal', value: 92.1, tone: 'mid' }
        ],
        takeaway: 'This progression is often read as architectural, but <strong>it is not separable in that way</strong>. Between VideoMAE and VideoMAE V2, which share an architecture family, the pretraining corpus, the backbone (633M to 1011M parameters), the input (16 frames at 224&sup2; to 64 frames at 266&sup2;) and the test-time protocol all change together, so the 2.6-point difference cannot be attributed to any one of them.',
        confound: ''
    }
};

function renderMatchedCase(key) {
    const host = document.getElementById('matched-chart');
    if (!host) return;
    const data = matchedCases[key];
    const scale = value => `${((value - 60) / 35) * 100}%`;

    let bars = '';
    if (data.rows) {
        bars = data.rows.map(row => `
          <div class="bar-row">
            <span class="bar-label">${row.label}<em>${row.code}</em></span>
            <span class="bar-track"><span class="bar-fill is-${row.tone}" style="width:${scale(row.value)}"></span></span>
            <span class="bar-value">${row.value.toFixed(1)}</span>
          </div>`).join('');
    } else {
        bars = data.pairs.map(pair => `
          <div class="bar-row is-pair">
            <span class="bar-label">${pair.label}<em>${pair.pre}</em></span>
            <span class="bar-track">
              <span class="bar-fill is-mid" style="width:${scale(pair.a)}"></span>
              <span class="bar-fill is-low" style="width:${scale(pair.b)}"></span>
            </span>
            <span class="bar-value">${pair.a.toFixed(1)} / ${pair.b.toFixed(1)}<em>&Delta; ${(pair.a - pair.b).toFixed(1)}</em></span>
          </div>`).join('');
    }

    // Each pair plots the same two benchmarks, so name them by colour once
    // instead of repeating "upper/lower" per row.
    const legend = data.pairs ? `
      <p class="bar-legend">
        <span><i class="bar-swatch is-mid"></i>Kinetics-400</span>
        <span><i class="bar-swatch is-low"></i>Something-Something V2</span>
      </p>` : '';

    host.innerHTML = `
      <h4 class="matched-title">${data.title}</h4>
      <p class="matched-lead">${data.lead}</p>
      ${legend}
      <div class="bar-chart" role="img" aria-label="${data.title}: top-1 accuracy comparison">${bars}</div>
      <p class="matched-axis">Bars are scaled from 60% to 95% top-1 accuracy.</p>
      <p class="matched-takeaway">${data.takeaway}</p>
      ${data.confound ? `<p class="matched-confound"><strong>Residual confound.</strong> ${data.confound}</p>` : ''}`;
}

function setupMatchedComparisons() {
    const tabs = document.getElementById('matched-tabs');
    if (!tabs) return;
    tabs.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
            tabs.querySelectorAll('button').forEach(other => {
                const active = other === button;
                other.classList.toggle('is-active', active);
                other.setAttribute('aria-pressed', String(active));
            });
            renderMatchedCase(button.dataset.case);
        });
    });
    renderMatchedCase('case3');
}

// More Works Dropdown Functionality
function toggleMoreWorks() {
    const dropdown = document.getElementById('moreWorksDropdown');
    const button = document.querySelector('.more-works-btn');
    if (!dropdown || !button) return;
    
    if (dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
        button.classList.remove('active');
    } else {
        dropdown.classList.add('show');
        button.classList.add('active');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(event) {
    const container = document.querySelector('.more-works-container');
    const dropdown = document.getElementById('moreWorksDropdown');
    const button = document.querySelector('.more-works-btn');
    
    if (container && !container.contains(event.target)) {
        dropdown.classList.remove('show');
        button.classList.remove('active');
    }
});

// Close dropdown on escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const dropdown = document.getElementById('moreWorksDropdown');
        const button = document.querySelector('.more-works-btn');
        if (!dropdown || !button) return;
        dropdown.classList.remove('show');
        button.classList.remove('active');
    }
});

// Copy BibTeX to clipboard
function copyBibTeX() {
    const bibtexElement = document.getElementById('bibtex-code');
    const button = document.querySelector('.copy-bibtex-btn');
    if (!button) return;
    const copyText = button.querySelector('.copy-text');
    
    if (bibtexElement) {
        navigator.clipboard.writeText(bibtexElement.textContent).then(function() {
            // Success feedback
            button.classList.add('copied');
            copyText.textContent = 'Cop';
            
            setTimeout(function() {
                button.classList.remove('copied');
                copyText.textContent = 'Copy';
            }, 2000);
        }).catch(function(err) {
            console.error('Failed to copy: ', err);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = bibtexElement.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            button.classList.add('copied');
            copyText.textContent = 'Cop';
            setTimeout(function() {
                button.classList.remove('copied');
                copyText.textContent = 'Copy';
            }, 2000);
        });
    }
}

// Scroll to top functionality
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide scroll to top button
window.addEventListener('scroll', function() {
    const scrollButton = document.querySelector('.scroll-to-top');
    if (!scrollButton) return;
    if (window.pageYOffset > 300) {
        scrollButton.classList.add('visible');
    } else {
        scrollButton.classList.remove('visible');
    }
});

// Video carousel autoplay when in view
function setupVideoCarouselAutoplay() {
    const carouselVideos = document.querySelectorAll('.results-carousel video');
    
    if (carouselVideos.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const video = entry.target;
            if (entry.isIntersecting) {
                // Video is in view, play it
                video.play().catch(e => {
                    // Autoplay failed, probably due to browser policy
                    console.log('Autoplay prevented:', e);
                });
            } else {
                // Video is out of view, pause it
                video.pause();
            }
        });
    }, {
        threshold: 0.5 // Trigger when 50% of the video is visible
    });
    
    carouselVideos.forEach(video => {
        observer.observe(video);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    var options = {
		slidesToScroll: 1,
		slidesToShow: 1,
		loop: true,
		infinite: true,
		autoplay: true,
		autoplaySpeed: 5000,
    }

	// Initialize all div with carousel class
    if (typeof bulmaCarousel !== 'undefined') {
        bulmaCarousel.attach('.carousel', options);
    }
	
    if (typeof bulmaSlider !== 'undefined') {
        bulmaSlider.attach();
    }
    
    // Setup video autoplay for carousel
    setupVideoCarouselAutoplay();

    setupAttentionPlayground();
    setupFigureLightbox();
    setupMatchedComparisons();

})
