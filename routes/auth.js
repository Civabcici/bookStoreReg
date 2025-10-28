const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../database/database');

const router = express.Router();

// Регистрация
router.post('/register', async (req, res) => {
    const { username, password, name } = req.body;
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.run(
            'INSERT INTO users (username, password, name) VALUES (?, ?, ?)',
            [username, hashedPassword, name],
            function(err) {
                if (err) {
                    return res.status(400).json({ error: 'Пользователь уже существует' });
                }
                res.json({ success: true, message: 'Регистрация прошла успешно' });
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Вход
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
        if (err || !user) {
            return res.status(400).json({ error: 'Неверные учетные данные' });
        }
        
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(400).json({ error: 'Неверные учетные данные' });
        }
        
        // Сохраняем пользователя в сессии
        req.session.user = {
            id: user.id,
            username: user.username,
            name: user.name,
            avatar: user.avatar,
            role: user.role
        };
        
        res.json({ success: true, user: req.session.user });
    });
});

// Выход
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Проверка авторизации
router.get('/check', (req, res) => {
    if (req.session.user) {
        res.json({ authenticated: true, user: req.session.user });
    } else {
        res.json({ authenticated: false });
    }
});

module.exports = router;