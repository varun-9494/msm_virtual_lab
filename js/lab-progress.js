/**
 * BVRIT Material Science & Metallurgy Virtual Lab
 * Shared progress tracking, projector theme manager (Pure Black vs Navy),
 * top/bottom experiment chrome, and concept-check widget.
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'bvrit_msm_vlab_progress_v1';
    const THEME_KEY = 'bvrit_msm_vlab_theme_v1';

    const EXPERIMENTS = [
        { id: 1, unit: 1, title: 'BRAVLAT: Bravais Lattice Explorer', file: 'experiments/experiment-1.html' },
        { id: 2, unit: 1, title: 'CRYSTAVIZ: 3D Crystal Structure Visualizer', file: 'experiments/experiment-2.html' },
        { id: 3, unit: 1, title: 'CRYSTAVIZ: Crystal Defects Visualizer', file: 'experiments/experiment-3.html' },
        { id: 4, unit: 1, title: 'Point Defects Simulator', file: 'experiments/experiment-4.html' },
        { id: 5, unit: 1, title: 'Strengthening Mechanisms Simulator', file: 'experiments/experiment-5.html' },
        { id: 6, unit: 2, title: 'Binary Phase Diagram Tool', file: 'experiments/experiment-6.html' },
        { id: 7, unit: 2, title: 'Fe–Fe₃C Phase Diagram Explorer', file: 'experiments/experiment-7.html' },
        { id: 8, unit: 2, title: 'Lever Rule Calculator', file: 'experiments/experiment-8.html' },
        { id: 9, unit: 2, title: 'Pb–Sn Phase Diagram Case Study', file: 'experiments/experiment-9.html' },
        { id: 10, unit: 3, title: 'Heat Treatment Simulator', file: 'experiments/experiment-10.html' },
        { id: 11, unit: 3, title: 'Surface Hardening Methods', file: 'experiments/experiment-11.html' },
        { id: 12, unit: 3, title: 'Martensite Formation', file: 'experiments/experiment-12.html' },
        { id: 13, unit: 3, title: 'Austempering & Martempering', file: 'experiments/experiment-13.html' }
    ];

    /* ── Theme Manager (Pure Black default vs Blue Navy comparison) ── */
    function getTheme() {
        try {
            return localStorage.getItem(THEME_KEY) === 'navy' ? 'navy' : 'black';
        } catch (e) {
            return 'black';
        }
    }

    function applyTheme(theme) {
        const t = theme === 'navy' ? 'navy' : 'black';
        document.documentElement.setAttribute('data-theme', t);
        try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
        const btn = document.getElementById('labThemeBtn');
        if (btn) {
            btn.innerHTML = t === 'black'
                ? '<i class="fas fa-adjust"></i> Theme: Pure Black'
                : '<i class="fas fa-adjust"></i> Theme: Navy Blue';
        }
        window.dispatchEvent(new CustomEvent('labthemechange', { detail: { theme: t } }));
    }

    function toggleTheme() {
        applyTheme(getTheme() === 'black' ? 'navy' : 'black');
    }

    function getCanvasColors() {
        const isBlack = getTheme() === 'black';
        return {
            bg: isBlack ? '#000000' : '#070f1e',
            bgSoft: isBlack ? '#08080a' : '#0b1528',
            grid: isBlack ? 'rgba(255,255,255,0.16)' : 'rgba(148,163,184,0.14)',
            axis: isBlack ? '#9ca3af' : '#64748b',
            text: isBlack ? '#ffffff' : '#f1f5f9',
            muted: isBlack ? '#cbd5e1' : '#94a3b8'
        };
    }

    // Apply immediately to avoid flash
    document.documentElement.setAttribute('data-theme', getTheme());

    /* ── Progress State ── */
    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {}
    }

    function markVisited(expId) {
        const key = String(expId);
        const state = loadState();
        const prev = state[key] || { visited: false, completed: false };
        state[key] = { ...prev, visited: true, lastVisited: new Date().toISOString() };
        saveState(state);
        return state[key];
    }

    function setCompleted(expId, completed) {
        const key = String(expId);
        const state = loadState();
        const prev = state[key] || { visited: true, completed: false };
        state[key] = {
            ...prev,
            visited: true,
            completed: Boolean(completed),
            completedAt: completed ? new Date().toISOString() : null
        };
        saveState(state);
        return state[key];
    }

    function toggleComplete(expId) {
        return setCompleted(expId, !getStatus(expId).completed);
    }

    function getStatus(expId) {
        return loadState()[String(expId)] || { visited: false, completed: false };
    }

    function getSummary() {
        const state = loadState();
        let visited = 0, completed = 0;
        const byUnit = { 1: { total: 0, completed: 0, visited: 0 }, 2: { total: 0, completed: 0, visited: 0 }, 3: { total: 0, completed: 0, visited: 0 } };

        EXPERIMENTS.forEach(function (exp) {
            const st = state[String(exp.id)] || {};
            byUnit[exp.unit].total += 1;
            if (st.visited) { visited += 1; byUnit[exp.unit].visited += 1; }
            if (st.completed) { completed += 1; byUnit[exp.unit].completed += 1; }
        });

        return {
            total: EXPERIMENTS.length,
            visited: visited,
            completed: completed,
            percent: Math.round((completed / EXPERIMENTS.length) * 100),
            byUnit: byUnit
        };
    }

    function reset() { saveState({}); }

    /* ── Experiment Header Navigation & Footer ── */
    function mountExperimentNav(expId, containerSelector) {
        markVisited(expId);
        applyTheme(getTheme());

        const container = document.querySelector(containerSelector || '.exp-nav-actions');
        if (container) {
            const prevId = expId > 1 ? expId - 1 : null;
            const nextId = expId < EXPERIMENTS.length ? expId + 1 : null;

            const prevLink = prevId
                ? `<a href="experiment-${prevId}.html" class="lab-nav-btn" title="Previous: ${EXPERIMENTS[prevId - 1].title}"><i class="fas fa-chevron-left"></i> <span>Exp ${prevId}</span></a>`
                : '';
            const nextLink = nextId
                ? `<a href="experiment-${nextId}.html" class="lab-nav-btn" title="Next: ${EXPERIMENTS[nextId - 1].title}"><span>Exp ${nextId}</span> <i class="fas fa-chevron-right"></i></a>`
                : '';

            container.innerHTML = `
                <button type="button" class="lab-theme-btn" id="labThemeBtn" title="Switch Pure Black / Navy Blue theme"></button>
                ${prevLink}
                <button type="button" class="lab-complete-btn" id="labCompleteBtn"></button>
                ${nextLink}
                <a href="../index.html#experiments" class="lab-back-btn"><i class="fas fa-arrow-left"></i> <span>Back to Lab</span></a>
            `;

            applyTheme(getTheme());
            document.getElementById('labThemeBtn').addEventListener('click', toggleTheme);

            const completeBtn = document.getElementById('labCompleteBtn');
            const updateCompleteBtn = () => {
                const st = getStatus(expId);
                completeBtn.classList.toggle('is-completed', st.completed);
                completeBtn.innerHTML = st.completed
                    ? '<i class="fas fa-check-circle"></i> Completed'
                    : '<i class="far fa-circle"></i> Mark Complete';
            };
            updateCompleteBtn();
            completeBtn.addEventListener('click', () => { toggleComplete(expId); updateCompleteBtn(); });
        }

        // Inject uniform projector-readable footer in every experiment
        if (!document.querySelector('.lab-footer')) {
            const footer = document.createElement('footer');
            footer.className = 'lab-footer';
            footer.innerHTML = `
                <div class="lab-footer-inner">
                    <span><strong>B. V. Raju Institute of Technology</strong> · Department of Mechanical Engineering</span>
                    <span>Material Science &amp; Metallurgy Virtual Laboratory (R25 A72C1) · Experiment ${expId} of ${EXPERIMENTS.length}</span>
                </div>
            `;
            document.body.appendChild(footer);
        }
    }

    /* ── Concept Check Widget ── */
    function mountQuiz(containerId, expId, questions) {
        const el = document.getElementById(containerId);
        if (!el || !Array.isArray(questions) || !questions.length) return;
        const answers = new Array(questions.length).fill(null);

        el.innerHTML = `
            <div class="quiz-box">
                <div class="quiz-header">
                    <h4><i class="fas fa-clipboard-check"></i> Concept Check</h4>
                    <span class="quiz-score" id="quizScore-${expId}">0 / ${questions.length} verified</span>
                </div>
                ${questions.map((q, qi) => `
                    <div class="quiz-q" data-qi="${qi}">
                        <p class="quiz-prompt">${qi + 1}. ${q.q}</p>
                        <div class="quiz-opts">
                            ${q.options.map((opt, oi) => `
                                <button type="button" class="quiz-opt" data-qi="${qi}" data-oi="${oi}">${opt}</button>
                            `).join('')}
                        </div>
                        <div class="quiz-feedback" id="qf-${expId}-${qi}"></div>
                    </div>
                `).join('')}
            </div>
        `;

        el.querySelectorAll('.quiz-opt').forEach(btn => {
            btn.addEventListener('click', function () {
                const qi = Number(btn.dataset.qi);
                const oi = Number(btn.dataset.oi);
                const q = questions[qi];
                const isCorrect = oi === q.answer;
                answers[qi] = isCorrect;

                el.querySelectorAll(`.quiz-opt[data-qi="${qi}"]`).forEach(b => b.classList.remove('correct', 'wrong'));
                btn.classList.add(isCorrect ? 'correct' : 'wrong');

                const fb = document.getElementById(`qf-${expId}-${qi}`);
                fb.textContent = isCorrect ? `Correct — ${q.explain}` : `Not quite. Hint: ${q.explain}`;
                fb.className = 'quiz-feedback ' + (isCorrect ? 'ok' : 'err');

                const score = answers.filter(Boolean).length;
                document.getElementById(`quizScore-${expId}`).textContent = `${score} / ${questions.length} verified`;

                if (score === questions.length) {
                    setCompleted(expId, true);
                    const completeBtn = document.getElementById('labCompleteBtn');
                    if (completeBtn) {
                        completeBtn.classList.add('is-completed');
                        completeBtn.innerHTML = '<i class="fas fa-check-circle"></i> Completed';
                    }
                }
            });
        });
    }

    global.LabTheme = {
        get: getTheme,
        apply: applyTheme,
        toggle: toggleTheme,
        colors: getCanvasColors
    };

    global.LabProgress = {
        EXPERIMENTS: EXPERIMENTS,
        markVisited: markVisited,
        setCompleted: setCompleted,
        toggleComplete: toggleComplete,
        getStatus: getStatus,
        getSummary: getSummary,
        reset: reset,
        mountExperimentNav: mountExperimentNav,
        mountQuiz: mountQuiz
    };
})(window);
