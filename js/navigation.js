// MOBILE MENU TOGGLE
const mobileToggle = document.getElementById('mobileToggle');
const navMenu = document.getElementById('navMenu');

if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', function () {
        navMenu.classList.toggle('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        }
    });
}

// Close menu when clicking a link
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        if (navMenu) navMenu.classList.remove('active');
        if (mobileToggle) {
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        }
    });
});

// TOGGLE UNITS (Open/Close experiment lists)
function toggleUnit(unitId) {
    const unitContent = document.getElementById(unitId);
    const unitToggle = document.getElementById(unitId + '-toggle');
    if (unitContent) unitContent.classList.toggle('active');
    if (unitToggle) unitToggle.classList.toggle('rotated');
}

function setAllUnits(open) {
    ['unit1', 'unit2', 'unit3'].forEach(function (unitId) {
        const unitContent = document.getElementById(unitId);
        const unitToggle = document.getElementById(unitId + '-toggle');
        if (unitContent) unitContent.classList.toggle('active', open);
        if (unitToggle) unitToggle.classList.toggle('rotated', open);
    });
}

function filterExperiments(query) {
    const q = (query || '').trim().toLowerCase();
    let totalMatches = 0;

    document.querySelectorAll('.unit-card').forEach(function (unitCard) {
        const items = unitCard.querySelectorAll('.experiment-item');
        let unitMatches = 0;
        items.forEach(function (item) {
            const text = item.textContent.toLowerCase();
            const show = !q || text.includes(q);
            item.style.display = show ? '' : 'none';
            if (show) unitMatches += 1;
        });

        totalMatches += unitMatches;
        unitCard.style.display = (q && unitMatches === 0) ? 'none' : '';
        if (q && unitMatches > 0) {
            const content = unitCard.querySelector('.unit-content');
            const toggle = unitCard.querySelector('.unit-toggle');
            if (content) content.classList.add('active');
            if (toggle) toggle.classList.add('rotated');
        }
    });

    const emptyMsg = document.getElementById('expSearchEmpty');
    if (emptyMsg) {
        emptyMsg.style.display = (q && totalMatches === 0) ? 'block' : 'none';
    }
}

// SMOOTH SCROLLING for anchor links
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            window.scrollTo({
                top: target.offsetTop - 78,
                behavior: 'smooth'
            });
        }
    });
});

// RENDER PROGRESS DASHBOARD & EXPERIMENT STATUS BADGES
function renderHomepageProgress() {
    if (typeof LabProgress === 'undefined') return;

    const summary = LabProgress.getSummary();
    const overallText = document.getElementById('overallProgressText');
    const overallBar = document.getElementById('overallProgressBar');
    if (overallText) {
        overallText.textContent = `${summary.completed} / ${summary.total} Completed (${summary.percent}%) · ${summary.visited} Explored`;
    }
    if (overallBar) {
        overallBar.style.width = summary.percent + '%';
    }

    [1, 2, 3].forEach(function (u) {
        const el = document.getElementById(`unit${u}ProgressText`);
        const stats = summary.byUnit[u];
        if (el && stats) {
            el.textContent = `${stats.completed} / ${stats.total} completed (${stats.visited} visited)`;
        }
    });

    document.querySelectorAll('[data-exp-status]').forEach(function (badge) {
        const id = Number(badge.dataset.expStatus);
        const st = LabProgress.getStatus(id);
        badge.classList.remove('visited', 'completed');
        if (st.completed) {
            badge.classList.add('completed');
            badge.innerHTML = '<i class="fas fa-check-circle"></i> Completed';
        } else if (st.visited) {
            badge.classList.add('visited');
            badge.innerHTML = '<i class="fas fa-clock"></i> Explored';
        } else {
            badge.innerHTML = '<i class="far fa-circle"></i> Not Started';
        }
    });
}

window.addEventListener('DOMContentLoaded', renderHomepageProgress);
window.addEventListener('pageshow', renderHomepageProgress);
