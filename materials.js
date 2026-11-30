document.addEventListener('DOMContentLoaded', function () {
    // --- 1. ЛОГИКА ПОИСКА, ФИЛЬТРОВ И СОРТИРОВКИ ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('material-search');
    const sortSelect = document.getElementById('material-sort');
    const cards = Array.prototype.slice.call(document.querySelectorAll('.cards-grid .card'));
    const emptyBlock = document.querySelector('.empty-result');

    let currentFilter = 'all';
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
            const okCat = (currentFilter === 'all') || (getCategory(card) === currentFilter);
            const okSearch = getTitle(card).indexOf(currentSearch) !== -1;
            const show = okCat && okSearch;
            card.style.display = show ? '' : 'none';
            if (show) visible++;
        });
        if (emptyBlock) {
            emptyBlock.style.display = (visible === 0) ? '' : 'none';
        }
    }

    filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            filterButtons.forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter') || 'all';
            applyState();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            currentSearch = searchInput.value.trim().toLowerCase();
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

            // Перерисовываем карточки в новом порядке
            const container = document.getElementById('cards-container');
            sorted.forEach(function (card) {
                container.appendChild(card);
            });
        });
    }

    // --- 2. КНОПКА "ПОДРОБНЕЕ" ---
    document.querySelectorAll('.btn-more').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const card = btn.closest('.card');
            const more = card.querySelector('.more-content');
            if (!more) return;
            const opened = more.classList.toggle('visible');
            btn.textContent = opened ? 'Свернуть' : 'Подробнее';
        });
    });

    applyState(); // Применяем фильтры при загрузке
});

// --- 3. МОИ ЗАПИСИ: черновик и проверка формы ---
const NOTES_KEY = "web8_notes";          // все заметки
const NOTES_DRAFT_KEY = "web8_draft_note"; // черновик текущей записи

// Ищем форму в секции «Мои записи»
const noteForm = document.querySelector(".notes-form") ||
                 document.querySelector("#notes .notes-form");

// Если формы на странице нет — выходим
if (noteForm) {
    // Поля: сначала пробуем по классам, потом по плейсхолдерам
    const nameInput = noteForm.querySelector(".note-name") ||
                      noteForm.querySelector('input[placeholder*="азвани"]');
    const descInput = noteForm.querySelector(".note-desc") ||
                      noteForm.querySelector('textarea') ||
                      noteForm.querySelector('input[placeholder*="писани"]');
    const notesList = document.querySelector(".notes-list");

    function saveDraft() {
        try {
            const draft = {
                name: nameInput ? nameInput.value : "",
                desc: descInput ? descInput.value : ""
            };
            localStorage.setItem(NOTES_DRAFT_KEY, JSON.stringify(draft));
        } catch (error) {
            console.error("Не удалось сохранить черновик записи:", error);
        }
    }

    function restoreDraft() {
        try {
            const data = localStorage.getItem(NOTES_DRAFT_KEY);
            if (!data) return;
            const draft = JSON.parse(data);

            if (nameInput && draft.name) nameInput.value = draft.name;
            if (descInput && draft.desc) descInput.value = draft.desc;
            console.log("Черновик записи восстановлен!");
        } catch (error) {
            console.error("Ошибка восстановления черновика:", error);
        }
    }

    // Черновик сохраняется при любом вводе
    [nameInput, descInput].forEach(function (input) {
        if (!input) return;
        input.addEventListener("input", saveDraft);
    });

    noteForm.addEventListener("submit", function (event) {
        // Отменяем перезагрузку страницы
        event.preventDefault();

        const name = nameInput ? nameInput.value.trim() : "";
        const desc = descInput ? descInput.value.trim() : "";

        if (name === "" || desc === "") {
            alert("Заполните название и описание записи");
            return;
        }

        try {
            const notes = JSON.parse(localStorage.getItem(NOTES_KEY)) || [];
            notes.push({ name: name, desc: desc, date: new Date().toISOString() });
            localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
        } catch (error) {
            console.error("Не удалось сохранить запись:", error);
        }

        // Сообщение об успехе — как в форме обратной связи
        const result = document.createElement("div");
        result.className = "message success";
        result.textContent = "Запись «" + name + "» добавлена!";
        const old = noteForm.querySelector(".message");
        if (old) old.remove();
        noteForm.appendChild(result);

        // Очищаем форму и удаляем черновик
        noteForm.reset();
        localStorage.removeItem(NOTES_DRAFT_KEY);
    });

    // Восстанавливаем черновик при загрузке страницы
    restoreDraft();
}
