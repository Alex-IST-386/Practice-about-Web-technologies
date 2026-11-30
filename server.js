const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.use(express.static(__dirname));

let users = [
    { id: 1, name: "Иван", email: "ivan@mail.ru", age: 20},
    { id: 2, name: "Анна", email: "anna@mail.ru", age: 22}
];

let nextId = 3;

app.get('/api/users', (req, res) => {
    res.json(users);
});

app.get('/api/users/:id', (req, res) => {
    const id = Number(req.params.id);
    const user = users.find(u => u.id === id);

    if (!user) {
        return res.status(404).json({ error: "Пользователь не найден" });
    }
    res.json(user);
});

app.post('/api/users', (req, res) => {
    // 1. Проверяем, что обязательные поля переданы
    if (!req.body.name || !req.body.email) {
        return res.status(400).json({ error: "Имя и email обязательны" });
    }

    // 2. ПРОВЕРКА НА УНИКАЛЬНОСТЬ: Ищем пользователя с таким же email
    const existingUser = users.find(u => u.email.toLowerCase() === req.body.email.toLowerCase());
    if (existingUser) {
        return res.status(400).json({ error: "Пользователь с такой почтой уже существует" });
    }

    // 3. Если проверка пройдена — создаем пользователя
    const newUser = {
        id: nextId++,
        name: req.body.name,
        email: req.body.email,
        age: req.body.age || 0
    };

    users.push(newUser);
    res.status(201).json(newUser);
});

app.patch('/api/users/:id', (req, res) => {
    const id = Number(req.params.id);
    const user = users.find(u => u.id === id);

    if (!user) {
        return res.status(404). json({ error: "Пользователь не найден" });
    }

    if (req.body.name) user.name = req.body.name;
    if (req.body.email) user.email = req.body.email;
    if (req.body.age) user.age = req.body.age;

    res.json(user);
});

app.delete('/api/users/:id', (req, res) => {
    const id = Number(req.params.id);
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Пользователь не найден" });
    }

    users.splice(index, 1);
    res.status(204).send();
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
