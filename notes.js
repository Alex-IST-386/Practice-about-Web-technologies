(function () {
    'use strict';

    var STORAGE_KEY = 'web8_saved_items';
    var DRAFT_KEY = 'web8_note_draft';

    var form = document.getElementById('note-form');
    var titleInput = document.getElementById('note-title');
    var descInput = document.getElementById('note-description');
    var list = document.getElementById('notes-list');
    var messageBox = document.getElementById('notes-message');

    // Если на странице нет раздела записей — тихо выходим
    if (!form || !titleInput || !descInput || !list) {
        return;
    }

    // ---------- Хранилище записей (localStorage) ----------

    function readItems() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (raw === null) {
                return [];
            }
            var parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                return [];
            }
            return parsed.filter(function (item) {
                return item && typeof item.id !== 'undefined' && typeof item.title === 'string';
            });
        } catch (e) {
            console.warn('Не удалось прочитать записи:', e);
            return [];
        }
    }

    function writeItems(items) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
            return true;
        } catch (e) {
            showMessage('Не удалось сохранить записи: ' + e.message, 'error');
            return false;
        }
    }

    // ---------- Черновик формы записи (sessionStorage) ----------

    function saveNoteDraft() {
        try {
            var draft = {
                title: titleInput.value,
                description: descInput.value
            };
            sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        } catch (e) {
            console.warn('Не удалось сохранить черновик записи:', e);
        }
    }

    function restoreNoteDraft() {
        try {
            var raw = sessionStorage.getItem(DRAFT_KEY);
            if (raw === null) return;
            var draft = JSON.parse(raw);
            if (typeof draft !== 'object' || draft === null) return;

            if (typeof draft.title === 'string') titleInput.value = draft.title;
            if (typeof draft.description === 'string') descInput.value = draft.description;
        } catch (e) {
            console.warn('Не удалось восстановить черновик записи:', e);
        }
    }

    function clearNoteDraft() {
        sessionStorage.removeItem(DRAFT_KEY);
    }

    // ---------- Отрисовка ----------

    function renderItems() {
        var items = readItems();

        list.textContent = '';

        if (items.length === 0) {
            var empty = document.createElement('p');
            empty.className = 'note-empty';
            empty.textContent = 'Записей пока нет. Добавьте первую!';
            list.appendChild(empty);
            return;
        }

        items.forEach(function (item) {
            var li = document.createElement('li');
            li.className = 'note-item';
            li.dataset.id = String(item.id);

            var title = document.createElement('strong');
            title.className = 'note-title-text';
            title.textContent = item.title;

            var desc = document.createElement('p');
            desc.className = 'note-description-text';
            desc.textContent = item.description || '';

            var meta = document.createElement('span');
            meta.className = 'note-meta';
            var dateObj = new Date(item.createdAt);
            if (isNaN(dateObj.getTime())) {
                meta.textContent = "Только что";
            } else {
                meta.textContent = dateObj.toLocaleString();
            }
            if (item.updatedAt) {
                meta.textContent += ` | Изменено: ${new Date(item.updatedAt).toLocaleString()}`;
            }
            var actions = document.createElement('div');
            actions.className = 'note-actions';

            var editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'note-edit-btn';
            editBtn.textContent = 'Редактировать';

            var delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'note-delete-btn';
            delBtn.textContent = 'Удалить';

            actions.appendChild(editBtn);
            actions.appendChild(delBtn);

            li.appendChild(title);
            li.appendChild(desc);
            li.appendChild(meta);
            li.appendChild(actions);
            list.appendChild(li);
        });
    }

    // Редактирование прямо в списке
    function startEdit(li, item) {
        if (li.classList.contains('note-editing')) {
            return;
        }

        li.classList.add('note-editing');
        li.textContent = '';

        var titleInputEdit = document.createElement('input');
        titleInputEdit.type = 'text';
        titleInputEdit.value = item.title;

        var descInputEdit = document.createElement('textarea');
        descInputEdit.value = item.description || '';

        var saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'note-save-btn';
        saveBtn.textContent = 'Сохранить';

        var cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'note-cancel-btn';
        cancelBtn.textContent = 'Отмена';

        li.appendChild(titleInputEdit);
        li.appendChild(descInputEdit);

        var actions = document.createElement('div');
        actions.className = 'note-actions';
        actions.appendChild(saveBtn);
        actions.appendChild(cancelBtn);
        li.appendChild(actions);
    }

    function saveEdit(li) {
        var id = li.dataset.id;
        var newTitle = li.querySelector('input').value;
        var newDesc = li.querySelector('textarea').value;

        if (!newTitle.trim()) {
            showMessage('Название не может быть пустым', 'error');
            return;
        }

        var items = readItems();
        var updated = false;
        items = items.map(function (item) {
            if (String(item.id) === id) {
                updated = true;
                return {
                    id: item.id,
                    title: newTitle.trim(),
                    description: newDesc,
                    createdAt: item.CreatedAt,
                    updatedAt: Date.now()
                };
            }
            return item;
        });

        if (!updated || !writeItems(items)) {
            return;
        }
        showMessage('Запись обновлена', 'success');
        renderItems();
    }

    // ---------- Операции CRUD ----------

    function addItem(title, description) {
        var items = readItems();
        items.push({
            id: Date.now(),
            title: title,
            description: description,
            createdAt: new Date().toISOString(),
            updatedAt: Date.now()
        });
        if (!writeItems(items)) {
            return false;
        }
        renderItems();
        return true;
    }

    function deleteItem(id) {
        if (!confirm('Вы действительно хотите удалить эту запись?')) {
            return;
        }
        var items = readItems().filter(function (item) {
            return String(item.id) !== id;
        });
        if (!writeItems(items)) {
            return;
        }
        renderItems();
        showMessage('Запись удалена', 'success');
    }

    // ---------- Сообщения ----------

    function showMessage(text, type) {
        if (!messageBox) {
            return;
        }
        messageBox.textContent = text;
        messageBox.className = 'message ' + (type || '');
        if (type === 'success') {
            setTimeout(function () {
                messageBox.textContent = '';
                messageBox.className = 'message';
            }, 3000);
        }
    }

    // ---------- Слушатели черновика ----------

    [titleInput, descInput].forEach(function (input) {
        input.addEventListener('input', saveNoteDraft);
        input.addEventListener('change', saveNoteDraft);
    });

    // Страховка: сохраняем перед перезагрузкой/закрытием вкладки
    window.addEventListener('beforeunload', saveNoteDraft);
    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') saveNoteDraft();
    });

    // ---------- События формы ----------

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var title = titleInput.value;
        var description = descInput.value;

        if (!title.trim()) {
            showMessage('Введите название записи', 'error');
            return;
        }

        if (addItem(title.trim(), description)) {
            form.reset();
            clearNoteDraft();
            showMessage('Запись добавлена', 'success');
        }
    });

    // Делегирование: один слушатель на весь список
    list.addEventListener('click', function (e) {
        var li = e.target.closest('.note-item');
        if (!li) {
            return;
        }
        var id = li.dataset.id;

        if (e.target.classList.contains('note-delete-btn')) {
            deleteItem(id);
            return;
        }

        if (e.target.classList.contains('note-edit-btn')) {
            var items = readItems();
            var item = null;
            items.forEach(function (it) {
                if (String(it.id) === id) {
                    item = it;
                }
            });
            if (item) {
                startEdit(li, item);
            }
            return;
        }

        if (e.target.classList.contains('note-save-btn')) {
            saveEdit(li);
            return;
        }

        if (e.target.classList.contains('note-cancel-btn')) {
            renderItems();
        }
    });

    // ---------- Старт ----------

    restoreNoteDraft();
    renderItems();
})();