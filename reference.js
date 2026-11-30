document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.getElementById('ref-search');
    const catSelect = document.getElementById('ref-category');
    const sortSelect = document.getElementById('ref-sort');
    const cards = Array.prototype.slice.call(document.querySelectorAll('.cards-grid .card'));
    const emptyBlock = document.querySelector('.empty-result');

    let currentCat = 'all';
    let currentSearch = '';

    function getCategory(card) {
        return (card.getAttribute('data-category') || '').trim().toLowerCase();
    }

    function getTitle(card) {
        const h = card.querySelector('h3');
        return h ? h.textContent.trim().toLowerCase() : '';
    }

    function applyState() {
        let visible = 0;
        cards.forEach(function (card) {
            const okCat = (currentCat === 'all') || (getCategory(card) === currentCat);
            const okSearch = getTitle(card).indexOf(currentSearch) !== -1;
            const show = okCat && okSearch;
            card.style.display = show ? '' : 'none';
            if (show) visible++;
        });
        if (emptyBlock) {
            emptyBlock.style.display = (visible === 0) ? '' : 'none';
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            currentSearch = searchInput.value.trim().toLowerCase();
            applyState();
        });
    }

    if (catSelect) {
        catSelect.addEventListener('change', function () {
            currentCat = catSelect.value;
            applyState();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', function () {
            const mode = sortSelect.value;
            const sorted = cards.slice();

            if (mode === 'alpha') {
                sorted.sort(function (a, b) { return getTitle(a).localeCompare(getTitle(b), 'ru'); });
            } else if (mode === 'alpha-desc') {
                sorted.sort(function (a, b) { return getTitle(b).localeCompare(getTitle(a), 'ru'); });
            }

            const container = document.getElementById('ref-container');
            sorted.forEach(function (card) {
                container.appendChild(card);
            });
        });
    }

    // Кнопка "Подробнее"
    document.querySelectorAll('.btn-more').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const card = btn.closest('.card');
            const more = card.querySelector('.more-content');
            if (!more) return;
            const opened = more.classList.toggle('visible');
            btn.textContent = opened ? 'Свернуть' : 'Подробнее';
        });
    });

    applyState();
});