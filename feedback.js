document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector(".feedback-form");

    // Если формы на странице нет — просто выходим
    if (!form) return;

    const DRAFT_KEY = "web8_draft_contacts";
    const nameInput = form.querySelector(".fb-name");
    const emailInput = form.querySelector(".fb-email");
    const messageInput = form.querySelector(".fb-message");

    function saveDraft() {
        try {
            const draft = {
                name: nameInput ? nameInput.value : "",
                email: emailInput ? emailInput.value : "",
                message: messageInput ? messageInput.value : ""
            };
            sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
            console.log("Черновик сохранен!"); // Для проверки в консоли
        } catch (error) {
            console.error("Не удалось сохранить черновик:", error);
        }
    }

    function restoreDraft() {
        try {
            const data = sessionStorage.getItem(DRAFT_KEY);
            if (!data) return;
            const draft = JSON.parse(data);

            if (nameInput && draft.name) nameInput.value = draft.name;
            if (emailInput && draft.email) emailInput.value = draft.email;
            if (messageInput && draft.message) messageInput.value = draft.message;
            console.log("Черновик восстановлен!");
        } catch (error) {
            console.error("Ошибка восстановления:", error);
        }
    }

    // Вешаем сохранение на ввод текста
    [nameInput, emailInput, messageInput].forEach(function (input) {
        if (!input) return;
        input.addEventListener("input", saveDraft);
    });

    form.addEventListener("submit", function (event) {
        // САМОЕ ВАЖНОЕ: отменяем перезагрузку страницы!
        event.preventDefault(); 

        const name = nameInput ? nameInput.value.trim() : "";
        const message = messageInput ? messageInput.value.trim() : "";

        if (name === "" || message === "") {
            alert("Заполните имя и текст сообщения");
            return;
        }

        // Показываем сообщение об успехе
        const result = document.createElement("div");
        result.className = "message success";
        result.textContent = "Спасибо, " + name + "! Сообщение отправлено (демо-режим).";

        // Удаляем старое сообщение, если оно было
        const old = form.querySelector(".message");
        if (old) old.remove();
        
        form.appendChild(result);

        // Очищаем форму и удаляем черновик
        form.reset();
        sessionStorage.removeItem(DRAFT_KEY);
    });

    // Восстанавливаем данные при загрузке страницы
    restoreDraft();
});