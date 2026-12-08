/* Benchmark profiles and the benchmark atlas.
 * Everything here is read from SURVEY_DATASETS (the dataset table and the
 * benchmark-architecture association table of the paper). Level words and
 * criteria follow the coding rubric; the stage summaries follow the
 * roadmap section; the structure examples follow the rubric section. */

(function () {
    if (typeof SURVEY_DATASETS === 'undefined') return;

    const NS = 'http://www.w3.org/2000/svg';

    function el(tag, attrs) {
        const node = document.createElementNS(NS, tag);
        Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
        return node;
    }

    function escapeHTML(text) {
        return String(text).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    }

    /* ---- Vocabulary of the dataset table ---------------------------- */

    const LANES = [
        { id: 'motion', label: 'Motion and fine-grained' },
        { id: 'procedural', label: 'Procedural and compositional' },
        { id: 'temporal', label: 'Temporal' },
        { id: 'vlm', label: 'Video-language and multimodal' }
    ];

    // Row shading that spans two groups: [lane it is drawn in, second color].
    const CATEGORY_PARTS = {
        motion: ['motion'],
        procedural: ['procedural'],
        temporal: ['temporal'],
        vlm: ['vlm'],
        motionprocedural: ['motion', 'procedural'],
        motionvlm: ['motion', 'vlm'],
        temporalprocedural: ['temporal', 'procedural'],
        proceduralvlm: ['procedural', 'vlm']
    };

    /* The five dimensions and their sub-variables. Each code carries
     * [filled steps, word, criterion]; the criteria are the "Threshold or
     * criterion" column of the coding rubric. */
    const NONE = [0, 'None', 'Absent or not applicable.'];
    const DIMENSIONS = [
        {
            id: 'mo', label: 'Motion characteristics', subs: [
                { key: 'mag', label: 'Magnitude', steps: 3, codes: {
                    L: [1, 'Low', 'Confined to hands or manipulated objects.'],
                    M: [2, 'Medium', 'Mixed whole-body and limb motion, moderate.'],
                    H: [3, 'High', 'Whole-body locomotion or ballistic limb motion.'] } },
                { key: 'fg', label: 'Fine-grained dependence', short: 'Fine-grained', flag: true, codes: {
                    '-': [0, 'No', 'Separable from coarse appearance and motion.'],
                    '+': [1, 'Yes', 'Subtle state transitions or sub-event ordering.'] } },
                { key: 'obj', label: 'Object-centric motion', short: 'Object-centric', flag: true, codes: {
                    '-': [0, 'No', 'Body motion alone; objects absent or background.'],
                    '+': [1, 'Yes', 'Manipulation or object-state change is central.'] } },
                { key: 'cam', label: 'Camera motion', short: 'Camera motion', flag: true, codes: {
                    '-': [0, 'No', 'Fixed or near-fixed camera.'],
                    '+': [1, 'Yes', 'Camera or ego-motion intrinsic to the capture.'] } },
                { key: 'vp', label: 'Viewpoint variability', short: 'Viewpoint variability', flag: true, codes: {
                    '-': [0, 'No', 'Single controlled viewpoint.'],
                    '+': [1, 'Yes', 'Multiple, paired, or in-the-wild viewpoints.'] } }
            ]
        },
        {
            id: 'te', label: 'Temporal reasoning', subs: [
                { key: 'dur', label: 'Physical duration', steps: 3, codes: {
                    S: [1, 'Short', 'Evaluation input of 10 s or less.'],
                    M: [2, 'Medium', 'Evaluation input longer than 10 s and up to 120 s.'],
                    L: [3, 'Long', 'Longer than 120 s, or untrimmed source video.'] } },
                { key: 'horizon', label: 'Reasoning horizon', steps: 3, codes: {
                    Lo: [1, 'Local', 'Resolvable from a short contiguous window.'],
                    In: [2, 'Intermediate', 'Several separated observations or ordered steps.'],
                    Lr: [3, 'Long-range', 'Depends on extended events or procedural stages.'] } }
            ]
        },
        {
            id: 'co', label: 'Compositional structure', subs: [
                { key: 'sem', label: 'Semantic hierarchy', steps: 2, codes: {
                    '-': [0, 'Absent', 'Flat label set.'],
                    '+': [1, 'Present', 'Coarse parent groupings documented only.'],
                    '++': [2, 'Prominent', 'Multi-level taxonomy released and evaluated.'] } },
                { key: 'proc', label: 'Procedural hierarchy', steps: 2, codes: {
                    '-': [0, 'Absent', 'Single atomic events.'],
                    '+': [1, 'Present', 'Procedural structure inherent but not annotated.'],
                    '++': [2, 'Prominent', 'Ordered or nested sub-events with boundaries.'] } }
            ]
        },
        {
            id: 're', label: 'Relational structure', subs: [
                { key: 'hoi', label: 'Human-object', steps: 2, codes: {
                    '-': [0, 'Absent', 'No object interaction required.'],
                    c: [1, 'Contextual', 'Objects informative but relation not required.'],
                    t: [2, 'Task-critical', 'Relation annotated or required for the target.'] } },
                { key: 'oo', label: 'Object-object', steps: 2, codes: {
                    '-': [0, 'Absent', 'No object-object relation involved.'],
                    c: [1, 'Contextual', 'Object context contributes but is not a target.'],
                    t: [2, 'Task-critical', 'Object relations annotated or required.'] } },
                { key: 'soc', label: 'Social / multi-agent', steps: 2, codes: {
                    '-': [0, 'Absent', 'Single actor or no inter-person relation.'],
                    c: [1, 'Contextual', 'People interact but relations are not annotated.'],
                    t: [2, 'Task-critical', 'Person-person or group relations define the label.'] } }
            ]
        },
        {
            id: 'mu', label: 'Multimodal richness', subs: [
                { key: 'align', label: 'Temporal alignment', steps: 3, codes: {
                    '-': NONE,
                    C: [1, 'Coarse', 'Association only at clip or video level.'],
                    S: [2, 'Segment-aligned', 'Correspondence given for segments or events.'],
                    D: [3, 'Dense', 'Fine-grained correspondence throughout the video.'] } },
                { key: 'pair', label: 'Pairing quality', steps: 3, codes: {
                    '-': NONE,
                    w: [1, 'Weak', 'Co-occurring or auto-transcribed, unverified.'],
                    c: [2, 'Curated', 'Automatic but filtered or model-curated.'],
                    v: [3, 'Verified', 'Manually annotated or second-annotator validated.'] } },
                { key: 'grnd', label: 'Grounding density', steps: 3, codes: {
                    '-': NONE,
                    s: [1, 'Sparse', 'Single clip-level association, no localization.'],
                    g: [2, 'Segment-level', 'Attached to a limited number of segments.'],
                    d: [3, 'Dense', 'Dense or spatially localized annotation.'] } }
            ]
        }
    ];

    const SUBS = {};
    DIMENSIONS.forEach(dimension => dimension.subs.forEach(sub => { SUBS[sub.key] = sub; }));

    // Split the five slash-separated code strings into one value per sub-variable.
    SURVEY_DATASETS.forEach(dataset => {
        dataset.codes = {};
        DIMENSIONS.forEach(dimension => {
            const parts = dataset[dimension.id].split('/');
            dimension.subs.forEach((sub, index) => { dataset.codes[sub.key] = parts[index]; });
        });
    });

    const MODALITY = {
        R: 'RGB', F: 'Optical flow', A: 'Audio', 'A (gaze)': 'Audio (gaze)', D: 'Depth',
        P: 'Pose / skeleton', IR: 'Infrared', I: 'Infrared', T: 'Text', IMU: 'IMU'
    };

    const VIEW = {
        '3P': 'Third-person', Ego: 'Egocentric', 'Ego+3P': 'Egocentric + third-person',
        '3P/Ego': 'Third-person / egocentric', '3P (UAV)': 'Third-person (UAV)',
        '3P (multi-view)': 'Third-person (multi-view)', Synth: 'Synthetic'
    };

    const ANNOTATION = [
        [/\bCls\b/g, 'class labels'], [/\bTemp\b/g, 'temporal segments'], [/\bST\b/g, 'spatiotemporal annotations'],
        [/\bCap\b/g, 'captions'], [/\bStep\b/g, 'procedural steps'], [/\bGrnd\b/g, 'text grounding'],
        [/\bQA\b/g, 'question answering'], [/\bHier\b/g, 'hierarchy'], [/\+/g, ' + ']
    ];

    /* ---- Benchmark-architecture associations ------------------------ */

    const FAMILIES = [
        { key: '2S', year: 2014, short: 'Two-stream', name: 'Two-stream CNN' },
        { key: '3D', year: 2014, short: '3D CNN', name: '3D CNN' },
        { key: 'CNN fusion', year: 2014, short: 'CNN fusion', name: '2D CNN with temporal fusion' },
        { key: 'CNN det', year: 2015, short: 'CNN detector', name: 'Region-based CNN detector' },
        { key: 'CNN (spec.)', year: 2017, short: 'Spectrogram CNN', name: '2D CNN over spectrograms' },
        { key: 'CNN+RNN', year: 2015, short: 'CNN + RNN', name: 'CNN encoder with recurrent temporal model' },
        { key: 'ConvLSTM', year: 2015, short: 'ConvLSTM', name: 'Convolutional LSTM' },
        { key: 'TSN', year: 2016, short: 'TSN / TSM', name: 'Temporal segment and temporal shift networks' },
        { key: 'TRN', year: 2017, short: 'TRN', name: 'Temporal relation network' },
        { key: 'RNN/TCN', year: 2016, short: 'RNN / TCN', name: 'Recurrent and temporal convolutional segmentation models' },
        { key: 'ST-GCN', year: 2018, short: 'ST-GCN', name: 'Spatiotemporal graph convolutional network' },
        { key: 'GNN', year: 2019, short: 'GNN', name: 'Graph neural network' },
        { key: 'TRF', year: 2021, short: 'Transformer', name: 'Video transformer' },
        { key: 'VLM', year: 2021, short: 'Video-language', name: 'Video-language model' }
    ];

    // year: first publication year of the family, from the association table.
    // Table tokens that are a variant of a family.
    const TOKEN_FAMILY = { '3D (I3D)': '3D', '3D (SlowFast)': '3D', 'CNN+LSTM': 'CNN+RNN', 'TSN/TSM': 'TSN' };
    const TOKEN_NAME = {
        '3D (I3D)': '3D CNN (I3D)', '3D (SlowFast)': '3D CNN (SlowFast)', TSN: 'Temporal segment network'
    };

    const TYPES = {
        I: { name: 'Introduced here', text: 'At least one listed family was introduced or first reported in a publication that used this benchmark.' },
        E: { name: 'Commonly evaluated', text: 'The family is commonly evaluated on this benchmark.' },
        R: { name: 'Retrospective', text: 'Every listed family postdates the benchmark by five years or more, and the association rests only on representative literature. It is not evidence that the benchmark motivated the family.' }
    };

    const BASIS = {
        O: 'the original benchmark or model-family publication',
        T: 'benchmark results reported in the result tables of the paper',
        L: 'a representative association reported in the literature'
    };

    function familyTokens(dataset) {
        return dataset.fam.split(',').map(token => token.trim());
    }

    function familyKey(token) {
        return TOKEN_FAMILY[token] || token;
    }

    function familyNames(dataset) {
        return familyTokens(dataset).map(token =>
            TOKEN_NAME[token] || FAMILIES.find(family => family.key === familyKey(token)).name);
    }

    function viewName(dataset) {
        return VIEW[dataset.v] || dataset.v;
    }

    function annotationText(dataset) {
        const text = ANNOTATION.reduce((acc, [pattern, word]) => acc.replace(pattern, word), dataset.an);
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    /* ---- Profile card ---------------------------------------------- */

    function definition(sub, code) {
        const [, word, criterion] = sub.codes[code];
        return `${sub.label}: ${word}. ${criterion}`;
    }

    function subHTML(sub, code) {
        const [level, word] = sub.codes[code];
        const def = escapeHTML(definition(sub, code));
        if (sub.flag) {
            return `<button type="button" class="flag${level ? ' is-on' : ''}" data-def="${def}"><b aria-hidden="true">${level ? '+' : '−'}</b>${escapeHTML(sub.short)}<span class="is-sr-only">: ${word}</span></button>`;
        }
        let cells = '';
        for (let i = 1; i <= sub.steps; i += 1) cells += `<i class="${i <= level ? 'is-on' : ''}"></i>`;
        return `<button type="button" class="sub-row" data-def="${def}">
            <span class="sub-label">${escapeHTML(sub.label)}</span>
            <span class="meter" aria-hidden="true">${cells}</span>
            <span class="meter-word${level ? '' : ' is-none'}">${escapeHTML(word)}</span>
          </button>`;
    }

    function dimensionHTML(dimension, dataset) {
        const rows = dimension.subs.filter(sub => !sub.flag).map(sub => subHTML(sub, dataset.codes[sub.key])).join('');
        const flags = dimension.subs.filter(sub => sub.flag).map(sub => subHTML(sub, dataset.codes[sub.key])).join('');
        return `<section class="dim-block">
            <h5>${escapeHTML(dimension.label)}</h5>
            ${rows}
            ${flags ? `<div class="flag-list">${flags}</div>` : ''}
            <p class="sub-def" hidden></p>
          </section>`;
    }

    function profileHTML(dataset, full) {
        const parts = CATEGORY_PARTS[dataset.c];
        const dims = DIMENSIONS.map(dimension => dimensionHTML(dimension, dataset)).join('');
        let extra = '';
        let facts = '';
        if (full) {
            const modalities = dataset.m.split(',').map(code => code.trim())
                .map(code => `<span class="mod-badge">${escapeHTML(MODALITY[code] || code)}</span>`).join('');
            const type = TYPES[dataset.ty];
            facts = `
          <dl class="dim-block profile-facts">
            <h5>Reported metadata</h5>
            <div><dt>Primary task</dt><dd>${escapeHTML(dataset.t)}</dd></div>
            <div><dt>Annotations</dt><dd>${escapeHTML(annotationText(dataset))}</dd></div>
            <div><dt>Modalities</dt><dd class="mod-list">${modalities}</dd></div>
          </dl>`;
            extra = `
          <div class="assoc-box">
            <span class="assoc-badge is-${dataset.ty}">${dataset.ty}</span>
            <div>
              <p class="assoc-title">Associated model families</p>
              <p class="assoc-names">${escapeHTML(familyNames(dataset).join(', '))}</p>
              <p class="assoc-type"><strong>${escapeHTML(type.name)}.</strong> ${escapeHTML(type.text)}</p>
              <p class="assoc-meta">Family first published ${escapeHTML(dataset.fy)} &middot; Supported by ${escapeHTML(BASIS[dataset.ba])}</p>
            </div>
          </div>`;
        }
        return `<article class="profile-card${full ? ' is-full' : ''}" data-cat="${parts[0]}">
            <h4>${escapeHTML(dataset.n)}</h4>
            <p class="profile-meta">${escapeHTML(dataset.yl)} &middot; ${escapeHTML(dataset.sc)} &middot; ${escapeHTML(viewName(dataset))}</p>
            <div class="dim-grid">${dims}${facts}</div>
            ${extra}
          </article>`;
    }

    // Tap any level to read the rubric criterion behind it.
    document.addEventListener('click', event => {
        const trigger = event.target.closest('[data-def]');
        if (!trigger) return;
        const block = trigger.closest('.dim-block');
        const line = block && block.querySelector('.sub-def');
        if (!line) return;
        const wasOpen = trigger.classList.contains('is-open');
        block.querySelectorAll('.is-open').forEach(node => node.classList.remove('is-open'));
        line.hidden = wasOpen;
        if (!wasOpen) {
            trigger.classList.add('is-open');
            line.textContent = trigger.dataset.def;
        }
    });

    /* Compact card: one line per dimension, naming only what is present.
     * The full fifteen codes live in the map's detail card. */
    function summaryLines(dataset) {
        const c = dataset.codes;
        const word = key => SUBS[key].codes[c[key]][1].toLowerCase();
        const strong = text => `<strong>${text}</strong>`;
        const level = (key, name) => {
            const steps = SUBS[key].codes[c[key]][0];
            if (!steps) return null;
            return steps === SUBS[key].steps ? strong(`${name} (${word(key)})`) : `${name} (${word(key)})`;
        };
        const join = (items, empty) => {
            const shown = items.filter(Boolean);
            return shown.length ? shown.join(', ') : `<span class="is-none">${empty}</span>`;
        };

        const flags = [['fg', 'fine-grained'], ['obj', 'object-centric'], ['cam', 'camera motion'], ['vp', 'varied viewpoints']]
            .filter(([key]) => c[key] === '+').map(([, name]) => name);
        return [
            ['Motion', [strong(`${SUBS.mag.codes[c.mag][1]} magnitude`)].concat(flags).join(', ')],
            ['Temporal', `${SUBS.dur.codes[c.dur][1]} input, ${c.horizon === 'Lo' ? 'local horizon' : strong(word('horizon') + ' horizon')}`],
            ['Compositional', join([level('sem', 'semantic hierarchy'), level('proc', 'procedural hierarchy')], 'No hierarchy')],
            ['Relational', join([level('hoi', 'human-object'), level('oo', 'object-object'), level('soc', 'social')], 'No relations required')],
            ['Multimodal', c.align === '-' && c.pair === '-' && c.grnd === '-'
                ? '<span class="is-none">No paired modality</span>'
                : join([c.align !== '-' && `${word('align')} alignment`, c.pair !== '-' && `${word('pair')} pairing`,
                    c.grnd !== '-' && `${word('grnd')} grounding`], '')]
        ];
    }

    function summaryHTML(dataset) {
        const rows = summaryLines(dataset).map(([label, text]) =>
            `<div class="sum-row"><dt>${label}</dt><dd>${text.replace(/^(<[^>]+>)?([a-z])/, (all, tag, letter) => (tag || '') + letter.toUpperCase())}</dd></div>`).join('');
        return `<article class="profile-card is-summary" data-cat="${CATEGORY_PARTS[dataset.c][0]}">
            <h4>${escapeHTML(dataset.n)}</h4>
            <p class="profile-meta">${escapeHTML(dataset.yl)} &middot; ${escapeHTML(viewName(dataset))}</p>
            <dl class="sum-list">${rows}</dl>
          </article>`;
    }

    function setupProfiles() {
        const host = document.getElementById('profile-grid');
        if (!host) return;
        const picks = ['UCF101', 'Something-Something V1/V2', 'EPIC-KITCHENS-100', 'Ego4D'];
        host.innerHTML = picks
            .map(name => SURVEY_DATASETS.find(dataset => dataset.n === name))
            .filter(Boolean)
            .map(summaryHTML)
            .join('');
    }

    /* ---- Atlas ------------------------------------------------------ */

    const STAGES = [
        {
            id: 'motion', title: 'Motion recognition',
            text: 'Early benchmarks contained short, trimmed clips with salient body motion and limited temporal context. They were accompanied by handcrafted descriptors, two-stream networks and 3D convolutional architectures designed to capture local spatiotemporal patterns. As larger benchmarks such as Kinetics expanded visual diversity and semantic coverage, progress increasingly depended on richer feature representations, larger model capacity and large-scale pretraining.',
            datasets: ['KTH actions', 'Weizmann', 'HMDB51', 'UCF101', 'Kinetics-400', 'Kinetics-600/700']
        },
        {
            id: 'temporal', title: 'Temporal reasoning',
            text: 'Actions became increasingly defined by object manipulations, temporal ordering and procedural context rather than by appearance alone, encouraging architectures that model long-range dependencies and hierarchical activity structure. Temporal aggregation networks, memory mechanisms and transformers emerged alongside these more demanding temporal characteristics.',
            datasets: ['Something-Something V1/V2', 'Breakfast', 'ActivityNet', 'Charades']
        },
        {
            id: 'interaction', title: 'Interaction modeling',
            text: 'These benchmarks emphasize human-object interactions, multiple agents, egocentric perception and evolving scene context. These characteristics encouraged attention mechanisms, graph-based reasoning and interaction-centric transformers that jointly model spatial relationships and temporal dynamics.',
            datasets: ['AVA', 'EPIC-KITCHENS', 'EPIC-KITCHENS-100', 'Ego4D']
        },
        {
            id: 'multimodal', title: 'Multimodal semantic understanding',
            text: 'Large-scale multimodal datasets expanded video understanding beyond visual recognition toward semantic grounding and cross-modal reasoning. They have accelerated the development of video-language pretraining, foundation models and video large language models.',
            datasets: ['HowTo100M', 'WebVid-2M/10M', 'InternVid']
        }
    ];

    /* Combinations the paper uses to show why each dimension is split into
     * sub-variables instead of one score. */
    const PRESETS = [
        {
            label: 'Long video, local reasoning', dim: 'te', set: { dur: 'L', horizon: 'Lo' }, pick: 'Sports-1M',
            note: 'Duration and reasoning horizon are coded independently. Sports-1M consists of untrimmed videos of several minutes, but its video-level label is normally recognizable from a short neighborhood.'
        },
        {
            label: 'Short video, long-range reasoning', dim: 'te', set: { dur: 'S', horizon: 'Lr' }, pick: 'CATER',
            note: 'CATER consists of short synthetic videos whose target requires tracking an object through occlusion and containment for the full sequence.'
        },
        {
            label: 'Small motion, fine-grained', dim: 'mo', set: { mag: 'L', fg: '+' }, pick: 'Something-Something V1/V2',
            note: 'Motion magnitude does not stand in for motion difficulty. Something-Something and EPIC-KITCHENS are coded as low magnitude and fine-grained dependent.'
        },
        {
            label: 'Large motion, fine-grained', dim: 'mo', set: { mag: 'H', fg: '+' }, pick: 'Diving48',
            note: 'Diving48 and FineGym are coded as high magnitude and fine-grained dependent, a combination that a single amplitude symbol cannot represent.'
        },
        {
            label: 'Object-object relations are the task', dim: 're', set: { oo: 't' }, pick: 'CATER',
            note: 'Relational structure does not track the number of visible agents. CATER, which contains no people at all, receives a task-critical object-object code.'
        },
        {
            label: 'Group relations define the label', dim: 're', set: { soc: 't' }, pick: 'Collective Activity',
            note: 'The crowded Collective Activity and Volleyball benchmarks receive a task-critical social code, whereas single-person egocentric benchmarks such as EPIC-KITCHENS-100 receive a task-critical human-object code.'
        },
        {
            label: 'Text paired only weakly', dim: 'mu', set: { pair: 'w' }, pick: 'WebVid-2M/10M',
            note: 'Multimodal richness separates web-scale weak pairing from grounded annotation. WebVid-2M, HowTo100M, YouCook2 and Ego4D all provide video plus text, yet receive different codes.'
        },
        {
            label: 'Dense, verified grounding', dim: 'mu', set: { align: 'D', pair: 'v', grnd: 'd' }, pick: 'Ego4D',
            note: 'Ego4D is coded with dense alignment, verified pairing and dense grounding, although it provides the same nominal video-plus-text pair as the web-scale corpora.'
        }
    ];

    function setupAtlas() {
        const host = document.getElementById('atlas');
        const scroller = document.getElementById('atlas-scroll');
        const tabs = document.getElementById('atlas-tabs');
        const options = document.getElementById('atlas-options');
        const panel = document.getElementById('atlas-panel');
        const detail = document.getElementById('atlas-detail');
        if (!host || !tabs || !options || !panel || !detail) return;

        const total = SURVEY_DATASETS.length;
        const state = {
            mode: 'stage', stage: null, family: null, type: null,
            dim: 'mo', structure: {}, preset: null, selected: null
        };

        /* Geometry: one band per category, one column per year. */
        const W = 1120;
        const sideX = 46;
        const yearMin = 2004;
        const yearMax = 2025;
        const step = 20;
        const xOf = year => sideX + ((year - yearMin) / (yearMax - yearMin)) * (W - 2 * sideX);

        const laneOf = dataset => CATEGORY_PARTS[dataset.c][0];
        const columns = {};
        SURVEY_DATASETS.forEach(dataset => {
            const key = `${laneOf(dataset)}:${dataset.y}`;
            (columns[key] = columns[key] || []).push(dataset);
        });

        let cursorY = 8;
        const laneBox = {};
        LANES.forEach(lane => {
            const tallest = Math.max(...Object.keys(columns)
                .filter(key => key.startsWith(lane.id + ':'))
                .map(key => columns[key].length));
            const height = tallest * step + 40;
            laneBox[lane.id] = { top: cursorY, height: height };
            cursorY += height + 8;
        });
        const axisY = cursorY + 6;
        const H = axisY + 30;

        const svg = el('svg', {
            viewBox: `0 0 ${W} ${H}`, class: 'atlas-svg', role: 'group',
            'aria-label': `${total} benchmarks placed by year and grouped as in the dataset table`
        });

        LANES.forEach(lane => {
            const box = laneBox[lane.id];
            svg.appendChild(el('rect', {
                x: 0, y: box.top, width: W, height: box.height, rx: 10,
                class: `atlas-lane is-${lane.id}`
            }));
            const label = el('text', { x: 14, y: box.top + 19, class: `atlas-lane-label is-${lane.id}` });
            label.textContent = lane.label;
            svg.appendChild(label);
        });

        for (let year = yearMin; year <= yearMax; year += 1) {
            const x = xOf(year);
            svg.appendChild(el('line', { x1: x, y1: 8, x2: x, y2: axisY - 6, class: 'atlas-grid' }));
            const label = el('text', { x: x, y: axisY + 14, class: 'atlas-year', 'text-anchor': 'middle' });
            label.textContent = year % 2 === 0 ? year : `'${String(year).slice(2)}`;
            svg.appendChild(label);
        }

        /* Family row under the axis, shown in the architecture view: each
         * family sits at its first publication year and is linked to the
         * benchmarks it is reported for. */
        const famRowEnd = [];
        const famNode = new Map();
        const famPoint = new Map();
        const famTop = H + 14;
        FAMILIES.slice().sort((a, b) => a.year - b.year).forEach(family => {
            const x = xOf(family.year);
            const text = `${family.name} \u00b7 ${family.year}`;
            const width = 22 + text.length * 6.3;
            const flip = x + width > W - 6;
            const left = flip ? x - width : x - 8;
            let row = famRowEnd.findIndex(end => end + 14 < left);
            if (row < 0) row = famRowEnd.length;
            famRowEnd[row] = left + width;
            const y = famTop + row * 24;
            const g = el('g', { class: 'atlas-family', tabindex: '0', role: 'button', 'aria-label': text });
            g.appendChild(el('rect', { x: left, y: y - 11, width: width, height: 22, rx: 11, class: 'atlas-family-hit' }));
            g.appendChild(el('circle', { cx: x, cy: y, r: 5, class: 'atlas-family-dot' }));
            const label = el('text', {
                x: flip ? x - 11 : x + 11, y: y + 4, class: 'atlas-family-label', 'text-anchor': flip ? 'end' : 'start'
            });
            label.textContent = text;
            g.appendChild(label);
            const toggle = () => { state.family = state.family === family.key ? null : family.key; update(true); };
            g.addEventListener('click', toggle);
            g.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
            });
            famNode.set(family.key, g);
            famPoint.set(family.key, [x, y]);
        });
        const HA = famTop + famRowEnd.length * 24 + 6;
        const linkLayer = el('g', { class: 'atlas-links' });
        const familyLayer = el('g', { class: 'atlas-families' });
        famNode.forEach(node => familyLayer.appendChild(node));
        svg.insertBefore(linkLayer, svg.querySelector('.atlas-year'));
        svg.appendChild(familyLayer);
        const links = [];

        const nodes = new Map();
        const position = new Map();
        Object.entries(columns).forEach(([key, list]) => {
            const [laneId, year] = key.split(':');
            const box = laneBox[laneId];
            const mid = box.top + 26 + (box.height - 34) / 2;
            list.forEach((dataset, index) => {
                const cx = xOf(Number(year));
                const cy = mid + (index - (list.length - 1) / 2) * step;
                const parts = CATEGORY_PARTS[dataset.c];
                const g = el('g', {
                    class: `atlas-dot is-type-${dataset.ty}`, tabindex: '0', role: 'button',
                    'aria-label': `${dataset.n}, ${dataset.yl}`
                });
                g.appendChild(el('circle', { cx: cx, cy: cy, r: 10, class: 'atlas-hit' }));
                g.appendChild(el('circle', { cx: cx, cy: cy, r: 7, class: `atlas-fill is-${parts[0]}` }));
                if (parts[1]) {
                    g.appendChild(el('path', {
                        d: `M ${cx} ${cy - 7} A 7 7 0 0 1 ${cx} ${cy + 7} Z`,
                        class: `atlas-fill is-${parts[1]}`
                    }));
                }
                g.appendChild(el('circle', { cx: cx, cy: cy, r: 2.6, class: 'atlas-mark' }));
                g.appendChild(el('circle', { cx: cx, cy: cy, r: 10.5, class: 'atlas-ring' }));
                g.addEventListener('click', () => select(dataset));
                g.addEventListener('keydown', event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        select(dataset);
                    }
                });
                g.addEventListener('mouseenter', () => showTip(dataset, g));
                g.addEventListener('focus', () => showTip(dataset, g));
                g.addEventListener('mouseleave', hideTip);
                g.addEventListener('blur', hideTip);
                svg.appendChild(g);
                nodes.set(dataset.n, g);
                position.set(dataset.n, cx);
                new Set(familyTokens(dataset).map(familyKey)).forEach(key => {
                    const [fx, fy] = famPoint.get(key);
                    const bend = axisY + 4;
                    const path = el('path', {
                        d: `M ${cx} ${cy} C ${cx} ${bend}, ${fx} ${(bend + fy) / 2 - 10}, ${fx} ${fy}`,
                        class: `atlas-link is-${parts[0]} is-type-${dataset.ty}`
                    });
                    linkLayer.appendChild(path);
                    links.push({ path: path, dataset: dataset, family: key });
                });
            });
        });

        host.appendChild(svg);
        const tip = document.createElement('div');
        tip.className = 'atlas-tip';
        tip.hidden = true;
        host.appendChild(tip);

        function showTip(dataset, node) {
            const dot = node.querySelector('.atlas-fill').getBoundingClientRect();
            const frame = host.getBoundingClientRect();
            tip.textContent = `${dataset.n} · ${dataset.yl}`;
            tip.hidden = false;
            const half = tip.offsetWidth / 2;
            const center = dot.left + dot.width / 2 - frame.left;
            tip.style.left = `${Math.min(Math.max(center, half + 4), frame.width - half - 4)}px`;
            tip.style.top = `${dot.top - frame.top - 8}px`;
        }

        function hideTip() {
            tip.hidden = true;
        }

        /* Which benchmarks the current controls pick out. */
        function activeFilters() {
            return Object.entries(state.structure).filter(([, code]) => code);
        }

        function matches() {
            if (state.mode === 'stage') {
                if (!state.stage) return SURVEY_DATASETS;
                const names = STAGES.find(stage => stage.id === state.stage).datasets;
                return SURVEY_DATASETS.filter(dataset => names.includes(dataset.n));
            }
            if (state.mode === 'arch') {
                return SURVEY_DATASETS.filter(dataset =>
                    (!state.family || familyTokens(dataset).some(token => familyKey(token) === state.family)) &&
                    (!state.type || dataset.ty === state.type));
            }
            const filters = activeFilters();
            return SURVEY_DATASETS.filter(dataset => filters.every(([key, code]) => dataset.codes[key] === code));
        }

        function chipButton(label, active, onClick) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'chip' + (active ? ' is-active' : '');
            button.setAttribute('aria-pressed', String(active));
            button.textContent = label;
            button.addEventListener('click', onClick);
            return button;
        }

        function optionRow(label) {
            const row = document.createElement('div');
            row.className = 'atlas-option-row' + (label ? ' is-labelled' : '');
            if (label) {
                const text = document.createElement('span');
                text.className = 'atlas-option-label';
                text.textContent = label;
                row.appendChild(text);
            }
            options.appendChild(row);
            return row;
        }

        function renderOptions() {
            options.innerHTML = '';
            if (state.mode === 'stage') {
                const row = optionRow();
                row.appendChild(chipButton('All benchmarks', !state.stage, () => { state.stage = null; update(true); }));
                STAGES.forEach((stage, index) => {
                    row.appendChild(chipButton(`${index + 1}. ${stage.title}`, state.stage === stage.id,
                        () => { state.stage = stage.id; update(true); }));
                });
            } else if (state.mode === 'arch') {
                const row = optionRow();
                FAMILIES.forEach(family => {
                    row.appendChild(chipButton(family.short, state.family === family.key, () => {
                        state.family = state.family === family.key ? null : family.key;
                        update(true);
                    }));
                });
                const legend = document.createElement('div');
                legend.className = 'assoc-legend';
                Object.entries(TYPES).forEach(([code, type]) => {
                    const count = SURVEY_DATASETS.filter(dataset => dataset.ty === code).length;
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'assoc-key' + (state.type === code ? ' is-active' : '');
                    button.setAttribute('aria-pressed', String(state.type === code));
                    button.innerHTML = `<span class="assoc-badge is-${code}">${code}</span>
                        <span><strong>${escapeHTML(type.name)} <em>${count}</em></strong>${escapeHTML(type.text)}</span>`;
                    button.addEventListener('click', () => {
                        state.type = state.type === code ? null : code;
                        update(true);
                    });
                    legend.appendChild(button);
                });
                options.appendChild(legend);
            } else {
                const dims = optionRow();
                DIMENSIONS.forEach(dimension => {
                    const used = dimension.subs.filter(sub => state.structure[sub.key]).length;
                    dims.appendChild(chipButton(dimension.label + (used ? ` · ${used}` : ''), state.dim === dimension.id,
                        () => { state.dim = dimension.id; update(false); }));
                });
                DIMENSIONS.find(dimension => dimension.id === state.dim).subs.forEach(sub => {
                    const row = optionRow(sub.label);
                    Object.entries(sub.codes).forEach(([code, [, word]]) => {
                        row.appendChild(chipButton(word, state.structure[sub.key] === code, () => {
                            state.structure[sub.key] = state.structure[sub.key] === code ? null : code;
                            state.preset = null;
                            update(true);
                        }));
                    });
                });
                const presets = optionRow('Examples from the paper');
                presets.classList.add('is-presets');
                PRESETS.forEach((preset, index) => {
                    presets.appendChild(chipButton(preset.label, state.preset === index, () => {
                        state.structure = Object.assign({}, preset.set);
                        state.dim = preset.dim;
                        state.preset = index;
                        state.selected = preset.pick;
                        update(true);
                    }));
                });
                if (activeFilters().length) {
                    presets.appendChild(chipButton('Clear', false, () => {
                        state.structure = {};
                        state.preset = null;
                        update(false);
                    }));
                }
            }
        }

        function renderPanel(found) {
            let title = 'Two decades of benchmarks';
            let text = `Every dot is one of the ${total} benchmarks in the dataset table of the paper, placed by year. Step through the four stages, or switch to architecture or structure, to see how the requirements moved.`;
            let listTitle = '';
            let showList = false;

            if (state.mode === 'stage' && state.stage) {
                const index = STAGES.findIndex(stage => stage.id === state.stage);
                title = `Stage ${index + 1}: ${STAGES[index].title}`;
                text = STAGES[index].text;
                listTitle = 'Benchmarks named in the paper';
                showList = true;
            } else if (state.mode === 'arch') {
                const count = code => found.filter(dataset => dataset.ty === code).length;
                if (state.family) {
                    title = FAMILIES.find(family => family.key === state.family).name;
                    text = `Listed for ${found.length} of ${total} benchmarks` +
                        (state.type ? ` as “${TYPES[state.type].name.toLowerCase()}”.`
                            : `: ${count('I')} introduced here, ${count('E')} commonly evaluated, ${count('R')} retrospective.`);
                    listTitle = 'Benchmarks';
                    showList = found.length > 0;
                } else if (state.type) {
                    title = `${TYPES[state.type].name}: ${found.length} of ${total} benchmarks`;
                    text = {
                        I: 'These associations are contemporaneous. Examples are Kinetics-400 and the inflated 3D convolutional family, NTU RGB+D 60 and spatiotemporal graph convolutions, and Something-Something and temporal relation networks.',
                        E: 'The family is commonly evaluated on the benchmark. Read together with the result tables of the paper, these entries show which families are currently strong on it.',
                        R: 'These entries should not be read as the benchmark motivating the family. The two-stream family listed alongside KTH (2004) and Weizmann (2005), for instance, was introduced a decade later using UCF101 and HMDB51.'
                    }[state.type];
                    listTitle = 'Benchmarks';
                    showList = true;
                } else {
                    title = 'Model families reported for each benchmark';
                    text = 'The paper lists associated model families in a table of their own, because an architecture is not an intrinsic property of a benchmark. Every association has a type. Pick a family, a type, or both.';
                }
            } else if (state.mode === 'structure') {
                const filters = activeFilters();
                if (filters.length) {
                    const summary = filters.map(([key, code]) => `${SUBS[key].label}: ${SUBS[key].codes[code][1]}`).join(' · ');
                    title = `${found.length} of ${total} benchmarks match`;
                    text = state.preset !== null ? PRESETS[state.preset].note
                        : (found.length ? 'These benchmarks share the selected codes.' : 'No benchmark in the table has this combination.');
                    text = `${summary}. ${text}`;
                    listTitle = 'Benchmarks';
                    showList = found.length > 0;
                } else {
                    title = 'Fifteen sub-variables, five dimensions';
                    text = 'Each dimension is split into sub-variables instead of one difficulty score: motion magnitude is not motion difficulty, and physical duration is not reasoning horizon. Pick a dimension and combine codes, or start from an example the paper uses.';
                }
            }

            panel.innerHTML = `<h4>${escapeHTML(title)}</h4><p>${escapeHTML(text)}</p>`;
            if (showList) {
                const heading = document.createElement('p');
                heading.className = 'atlas-list-title';
                heading.textContent = listTitle;
                panel.appendChild(heading);
                const list = document.createElement('div');
                list.className = 'atlas-names';
                found.forEach(dataset => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'atlas-name' + (state.selected === dataset.n ? ' is-active' : '');
                    button.dataset.cat = CATEGORY_PARTS[dataset.c][0];
                    button.textContent = dataset.n;
                    button.addEventListener('click', () => select(dataset));
                    list.appendChild(button);
                });
                panel.appendChild(list);
            }
        }

        function renderDetail() {
            const dataset = SURVEY_DATASETS.find(item => item.n === state.selected);
            detail.innerHTML = dataset ? profileHTML(dataset, true) : '';
        }

        function select(dataset) {
            state.selected = dataset.n;
            update(false);
        }

        function update(moveView) {
            const found = matches();
            const names = new Set(found.map(dataset => dataset.n));
            // Keep the detail card on a benchmark that the current filter shows.
            if (moveView && found.length && found.length !== total && !names.has(state.selected)) {
                state.selected = found[0].n;
            }
            const arch = state.mode === 'arch';
            svg.classList.toggle('is-arch', arch);
            svg.setAttribute('viewBox', `0 0 ${W} ${arch ? HA : H}`);
            // Links: the chosen family, or else the selected benchmark, stands out.
            links.forEach(link => {
                const shown = names.has(link.dataset.n) && (!state.family || link.family === state.family);
                const strong = shown && (state.family || state.type ? true : link.dataset.n === state.selected);
                link.path.classList.toggle('is-hidden', !shown);
                link.path.classList.toggle('is-strong', strong);
            });
            const used = new Set(links.filter(link => names.has(link.dataset.n)).map(link => link.family));
            famNode.forEach((node, key) => {
                node.classList.toggle('is-active', state.family === key);
                node.classList.toggle('is-dim', state.family ? state.family !== key : !used.has(key));
            });
            nodes.forEach((node, name) => {
                node.classList.toggle('is-dim', !names.has(name));
                node.classList.toggle('is-selected', name === state.selected);
            });
            tabs.querySelectorAll('button').forEach(button => {
                const active = button.dataset.mode === state.mode;
                button.classList.toggle('is-active', active);
                button.setAttribute('aria-selected', String(active));
            });
            renderOptions();
            renderPanel(found);
            renderDetail();

            // On narrow screens the map scrolls sideways: bring the matches into view.
            if (moveView && scroller && scroller.scrollWidth > scroller.clientWidth + 4 && found.length && found.length !== total) {
                const xs = found.map(dataset => position.get(dataset.n));
                if (state.mode === 'arch' && state.family) xs.push(famPoint.get(state.family)[0]);
                const center = ((Math.min(...xs) + Math.max(...xs)) / 2 / W) * scroller.scrollWidth;
                scroller.scrollTo({ left: Math.max(0, center - scroller.clientWidth / 2), behavior: 'smooth' });
            }
        }

        tabs.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', () => {
                state.mode = button.dataset.mode;
                update(true);
            });
        });

        state.selected = 'Something-Something V1/V2';
        update(false);
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupProfiles();
        setupAtlas();
    });
})();
