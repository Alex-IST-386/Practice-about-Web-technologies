console.log("Скрипт script.js подключен");

const siteName = "Мой сайт";
const now = new Date();
const year = now.getFullYear();
const hours = now.getHours();
const dayOfWeek = now.getDay();
let visitsToday = 1;

//Задание 6. Хранение пользователей
const users = [];

// 1. Вывод в консоль каждой переменной
console.log("Тип siteName:", typeof siteName);
console.log("Тип year:", typeof year);
console.log("Тип visitsToday:", typeof visitsToday);

// 2. Записываем текст в подвал через шаблонную строку
const footerText = document.getElementById('footer-text');
footerText.textContent = `© ${year} ${siteName}`;

//3.1 Приветствие (if / else if / else)
let greeting = "";

if (hours >= 0 && hours <= 5) {
    greeting = "Доброй ночи!";
} else if (hours >= 6 && hours <= 11) {
    greeting = "Доброе утро!";
} else if (hours >= 12 && hours <= 17) {
    greeting = "Добрый день!";
} else {
    greeting = "Добрый вечер!";
}

// Выводим приветствие в шапку (там, где мы добавили <p id = "greeting"></p>)
document.getElementById("greeting").textContent = greeting;

// Задание 3.2: День недели (switch)
let dayText = "";

switch (dayOfWeek) {
    case 0:
    case 6:
        dayText = "Сегодня выходной";
        break;
    default:
        dayText = "Сегодня рабочий день";
        break;
}

const isWorkDay = dayOfWeek >= 1 && dayOfWeek <= 5;
const isWorkTime = hours >= 9 && hours <= 18;
const workStatus = isWorkDay && isWorkTime ? "Мы сейчас работаем" : "Мы сейчас не работаем";

document.getElementById("day-info").textContent = `${dayText}. ${workStatus}`;

// Функция для вывода времени на экран

function updateClock() {
    const now = new Date();

    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();

    hours = hours < 10 ? "0" + hours : hours;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    seconds = seconds < 10 ? "0" + seconds : seconds;

    //Формируем строку времени
    const timeString = `${hours}:${minutes}:${seconds}`;

    document.getElementById("live-clock").textContent = timeString;
}

updateClock();

setInterval(updateClock, 1000);

//Задание 4.1: Функции проверки

function isAdult(age) {
    return age >= 18;
}

function isValidName(name) {
    return name.trim().length >= 2;
}

function isValidEmail(email) {
    return email.includes("@") && email.includes(".");
}

//Задание 4.2: Обработчик формы

const form = document.getElementById("register-form");
const message = document.getElementById("form-message");

form.addEventListener("submit", async function (event) {
    event.preventDefault(); //Отменяем перезагрузку страницы

    const name = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const birthDate = document.getElementById("date").value;
    const age = calculateAge(birthDate);

    const errors = validateForm(name, email, password, age);

    message.innerHTML = "";

    if (errors.length > 0) {
        message.className = "message error";
        for (let i = 0; i < errors.length; i++) {
            message.innerHTML += `${errors[i]}<br>`;
        }
    } else {
        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    age: age
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Ошибка при сохранении");
            }

            const newUser = await response.json();

            message.className = "message success";
            message.textContent = `Спасибо, ${newUser.name}! Вы успешно зарегистрированы на сервере (ID: ${newUser.id})`;

            form.reset();
            loadUsers();
        }   catch (error) {
            message.className = "message error";
            message.textContent = "Ошибка: " + error.message;
        }
    }
});

// Задание 5.1: Список преимуществ

const advantages = [
    "Быстрая регистрация",
    "Удобный и понятный интерфейс",
    "Надежная защита данных"
];

const advantagesList = document.getElementById("advantages");
// Сначала выводим через for
for (let i = 0; i < advantages.length; i++) {
    advantagesList.innerHTML += `<li>${advantages[i]}</li>`;
}

// Задание 5.2: Подсчет цифр в пароле
function countDigits(text) {
    let count = 0;

    for (let i = 0; i < text.length; i++) {
        if (text[i] >= "0" && text[i] <= "9") {
            count++;
        }
    }

    return count;
}

//Задание 5.3: Функция проверки всей формы

function validateForm(name, email, password, age) {
    let errors = [];

    if (!isValidName(name)) {
        errors.push("Имя должно содержать минимум 2 символа.");
    }

    if (!isValidEmail(email)) {
        errors.push("Введите корректный email (должен быть символ '@' и указатель доменного имени (например, .com)");
    }

    if (password.length < 6) {
        errors.push("Пароль должен иметь не менее 6 символов");
    } else if (countDigits(password) === 0) {
        errors.push("Пароль должен содержать хотя бы одну цифру");
    }

    if (!isAdult(age)) {
        errors.push("Вам должно быть не меньше 18 лет");
    }

    const agreeCheckbox = document.getElementById('agree-rules');

    // Если он существует на странице и НЕ отмечен (false)
    if (agreeCheckbox && !agreeCheckbox.checked) {
        errors.push("Необходимо согласиться с правилами использования сайта.");
    }

    return errors;
}



function calculateAge(birthDateString) {
    if (!birthDateString) return 0;

    const birthDate = new Date(birthDateString);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}

//Практика 4. JavaScript и DOM

// 1. Получаем доступ к элементам
const title = document.getElementById('main-title');
const paragraph = document.getElementById('main-paragraph');
const changeTextBtn = document.getElementById('change-text-btn');
const itemList = document.getElementById('item-list');
const newItemInput = document.getElementById('new-item-input');
const addItemBtn = document.getElementById('add-item-btn');

// 2. Меняем текст и цвет при клике на кнопку
changeTextBtn.addEventListener("click", function(){
    paragraph.textContent = 'Текст абзаца был изменен';
    title.style.color = 'blue';
});

// 3. Функция добавления обработчика на элементе
function addListItemClickHandler(li) {
    li.addEventListener("click", function(){
        alert('Вы кликнули по элементу: ' + li.textContent);
    });
}

// 4. Вешаем обработчик на существующие элементы списка
const listItems = itemList.getElementsByTagName('li');
for (let i = 0; i < listItems.length; i++) {
    addListItemClickHandler(listItems[i]);
}

// 5. Добавление нового элемента в список
addItemBtn.addEventListener('click', function() {
    const newValue = newItemInput.value.trim();

    if (newValue === '') {
        alert('Введите текст для нового элемента!');
        return;
    }

    const newLi = document.createElement('li');
    newLi.textContent = newValue;

    addListItemClickHandler(newLi);
    itemList.appendChild(newLi);
    newItemInput.value = '';
});

//Самостоятельное задание. Перемещение

const list1 = document.getElementById('list-1');
const list2 = document.getElementById('list-2');
const moveTo2Btn = document.getElementById('move-to-2');
const moveTo1Btn = document.getElementById('move-to-1');

//Функция, которая делает элемент списка кликабельными для выделения
function makeSelectable(ulElement) {
    ulElement.addEventListener('click', function(event) {
        if (event.target.tagName == 'LI') {
            //toggle - добавляет класс если его нет и убирает, если есть
            event.target.classList.toggle('selected');
        }
    });
}

// Включаем выделение для обоих списков
makeSelectable(list1);
makeSelectable(list2);

//Логика переноса
function moveItems(fromList, toList) {
    //Находим все выделенные элементы
    const selected = fromList.querySelectorAll('.selected');

    if (selected.length === 0) {
        alert('Выберите хотя бы один элемент!');
        return;
    }

    selected.forEach(function(item) {
        item.classList.remove('selected');
        toList.appendChild(item);
    });
}

moveTo2Btn.addEventListener('click', () => moveItems(list1, list2));
moveTo1Btn.addEventListener('click', () => moveItems(list2, list1));

const burgerBtn = document.getElementById('burger-btn');
const navMenu = document.getElementById('nav-menu');

burgerBtn.addEventListener('click', function() {
    navMenu.classList.toggle('active');
});

const navLinks = navMenu.querySelectorAll('a');
navLinks.forEach(function(link) {
    link.addEventListener('click', function() {
        navMenu.classList.remove('active');
    });
});

async function loadUsers() {
    try {
        const response = await fetch('/api/users');

        // Проверяем, что сервер ответил успешно (статус 200-299)
        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        // Проверяем, что сервер вернул именно JSON, а не HTML
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            throw new TypeError("Сервер вернул не JSON (возможно, открыт не тот порт)");
        }

        const users = await response.json();

        const list = document.getElementById('users-list');
        list.innerHTML = '';

                users.forEach(user => {
            const li = document.createElement('li');
            li.style.padding = '10px';
            li.style.borderBottom = '1px solid #ccc';
            li.style.display = 'flex';
            li.style.flexWrap = 'wrap'; // <-- Разрешаем переносить элементы
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'center';
            li.style.gap = '10px'; // <-- Отступ между текстом и кнопками

            li.innerHTML = `
              <div style="display: flex; flex-direction: column; word-break: break-word; min-width: 150px;">
                <span><strong>${user.name}</strong></span>
                <span style="font-size: 14px; color: #666;">(${user.email}, ${user.age} лет)</span>
              </div>
              <div style="display: flex; gap: 5px; flex-shrink: 0;">
                <button onclick="editUser(${user.id})" style="background: #f39c12; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Изменить</button>
                <button onclick="deleteUser(${user.id})" style="background: #c0392b; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Удалить</button>
              </div>
            `;
            list.appendChild(li);
        });
    }  catch(error) {
        console.error("Ошибка загрузки:", error);
        // Можно вывести сообщение в HTML, чтобы было понятно
        const list = document.getElementById('users-list');
        if (list) list.innerHTML = `<li style="color:red">Не удалось загрузить пользователей: ${error.message}</li>`;
    }
}


async function deleteUser(id) {
    if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) return;

    try {
        const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Пользователь удален с сервера');
            loadUsers();
        }
    } catch(error) {
        console.error("Ошибка удаления:", error);
    }
}

loadUsers();

// Функция редактирования пользователя
async function editUser(id) {
    // 1. Спрашиваем имя
    const newName = prompt("Введите новое имя (или оставьте пустым, чтобы не менять):");

    // 2. Спрашиваем email
    const newEmail = prompt("Введите новый email (или оставьте пустым, чтобы не менять):");

    // 3. Спрашиваем возраст
    const newAge = prompt("Введите новый возраст (или оставьте пустым, чтобы не менять):");

    // Создаем объект для отправки
    const updatedData = {};

    // Добавляем в объект только то, что пользователь реально ввел
    if (newName && newName.trim() !== "") updatedData.name = newName.trim();
    if (newEmail && newEmail.trim() !== "") updatedData.email = newEmail.trim();
    if (newAge && newAge.trim() !== "") updatedData.age = Number(newAge.trim());

    // Если пользователь вообще ничего не изменил (нажал отмену везде) - выходим
    if (Object.keys(updatedData).length === 0) return;

    try {
        const response = await fetch(`/api/users/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData) // Отправляем только измененные поля
        });

        if (response.ok) {
            alert('Данные успешно обновлены!');
            loadUsers(); // Перерисовываем список
        }
    } catch (error) {
        console.error("Ошибка:", error);
    }
}