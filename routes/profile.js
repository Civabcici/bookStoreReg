const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../database/database');

const router = express.Router();

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB лимит
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Получение профиля
router.get('/', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    res.json({ user: req.session.user });
});

// Обновление профиля с аватаром
router.post('/update', upload.single('avatar'), (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Not authenticated' });
    }

    const { name } = req.body;
    const avatar = req.file ? req.file.filename : null;
    const userId = req.session.user.id;

    let updateQuery = 'UPDATE users SET name = ?';
    let queryParams = [name];

    if (avatar) {
        updateQuery += ', avatar = ?';
        queryParams.push(avatar);
    }

    updateQuery += ' WHERE id = ?';
    queryParams.push(userId);

    db.run(updateQuery, queryParams, function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }

        // Обновляем данные в сессии
        if (avatar) {
            req.session.user.avatar = avatar;
        }
        req.session.user.name = name;

        res.json({ 
            success: true, 
            user: req.session.user,
            message: 'Profile updated successfully'
        });
    });
});

module.exports = router;