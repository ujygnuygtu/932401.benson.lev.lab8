const db = require('../database/database');

function getAllAds(req, res) {
    let sql = 'SELECT * FROM ads WHERE 1=1';
    const params = [];

    const { search, category, minPrice, maxPrice } = req.query;

    if (search) {
        sql += ' AND title LIKE ?';
        params.push(`%${search}%`);
    }

    if (category) {
        sql += ' AND category = ?';
        params.push(category);
    }

    if (minPrice !== undefined && minPrice !== '') {
        sql += ' AND price >= ?';
        params.push(Number(minPrice));
    }

    if (maxPrice !== undefined && maxPrice !== '') {
        sql += ' AND price <= ?';
        params.push(Number(maxPrice));
    }

    db.all(sql, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка получения объявлений' });
        }

        res.json(rows);
    });
}

function getAdById(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }

    db.get('SELECT * FROM ads WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Ошибка получения объявления' });
        }

        if (!row) {
            return res.status(404).json({ error: 'Объявление не найдено' });
        }

        res.json(row);
    });
}

function createAd(req, res) {
    const { title, description, price, category } = req.body;

    if (
        typeof title !== 'string' || title.trim() === '' ||
        typeof description !== 'string' || description.trim() === '' ||
        typeof category !== 'string' || category.trim() === '' ||
        price === undefined || price === null ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
    ) {
        return res.status(400).json({ error: 'Проверьте правильность введённых данных' });
    }

    const sql = `
        INSERT INTO ads (title, description, price, category, status)
        VALUES (?, ?, ?, ?, 'active')
    `;

    const params = [
        title.trim(),
        description.trim(),
        Number(price),
        category.trim()
    ];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: 'Ошибка создания объявления' });
        }

        db.get('SELECT * FROM ads WHERE id = ?', [this.lastID], (err, row) => {
            if (err) {
                return res.status(500).json({ error: 'Ошибка получения объявления' });
            }

            res.status(201).json(row);
        });
    });
}

function updateAd(req, res) {
    const id = Number(req.params.id);
    const { title, description, price, category, status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }

    if (
        typeof title !== 'string' || title.trim() === '' ||
        typeof description !== 'string' || description.trim() === '' ||
        typeof category !== 'string' || category.trim() === '' ||
        price === undefined || price === null ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0 ||
        !['active', 'sold', 'archived'].includes(status)
    ) {
        return res.status(400).json({ error: 'Проверьте правильность введённых данных' });
    }

    const sql = `
        UPDATE ads
        SET title = ?, description = ?, price = ?, category = ?, status = ?
        WHERE id = ?
    `;

    const params = [
        title.trim(),
        description.trim(),
        Number(price),
        category.trim(),
        status,
        id
    ];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: 'Ошибка изменения объявления' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Объявление не найдено' });
        }

        db.get('SELECT * FROM ads WHERE id = ?', [id], (err, row) => {
            if (err) {
                return res.status(500).json({ error: 'Ошибка получения объявления' });
            }

            res.json(row);
        });
    });
}

function deleteAd(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }

    db.run('DELETE FROM ads WHERE id = ?', [id], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Ошибка удаления объявления' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Объявление не найдено' });
        }

        res.json({ message: 'Объявление успешно удалено' });
    });
}

module.exports = {
    getAllAds,
    getAdById,
    createAd,
    updateAd,
    deleteAd
};