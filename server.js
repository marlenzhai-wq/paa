const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Подключение к базе данных
const dbPath = path.join(__dirname, 'database', 'hr_database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Подключение к базе данных установлено');
    }
});

// ========== API для отделов ==========
app.get('/api/departments', (req, res) => {
    db.all('SELECT * FROM departments ORDER BY name', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/departments', (req, res) => {
    const { name, description } = req.body;
    db.run('INSERT INTO departments (name, description) VALUES (?, ?)', [name, description], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id: this.lastID, name, description });
    });
});

app.put('/api/departments/:id', (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    db.run('UPDATE departments SET name = ?, description = ? WHERE id = ?', 
        [name, description, id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Отдел обновлен', changes: this.changes });
    });
});

app.delete('/api/departments/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM departments WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Отдел удален', changes: this.changes });
    });
});

// ========== API для должностей ==========
app.get('/api/positions', (req, res) => {
    db.all('SELECT * FROM positions ORDER BY name', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/positions', (req, res) => {
    const { name, salary, description } = req.body;
    db.run('INSERT INTO positions (name, salary, description) VALUES (?, ?, ?)', 
        [name, salary, description], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id: this.lastID, name, salary, description });
    });
});

app.put('/api/positions/:id', (req, res) => {
    const { id } = req.params;
    const { name, salary, description } = req.body;
    db.run('UPDATE positions SET name = ?, salary = ?, description = ? WHERE id = ?', 
        [name, salary, description, id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Должность обновлена', changes: this.changes });
    });
});

app.delete('/api/positions/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM positions WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Должность удалена', changes: this.changes });
    });
});

// ========== API для сотрудников ==========
app.get('/api/employees', (req, res) => {
    const { department_id, search } = req.query;
    let query = `
        SELECT 
            e.*,
            d.name as department_name,
            p.name as position_name,
            p.salary as position_salary
        FROM employees e
        JOIN departments d ON e.department_id = d.id
        JOIN positions p ON e.position_id = p.id
    `;
    const params = [];
    
    if (department_id) {
        query += ' WHERE e.department_id = ?';
        params.push(department_id);
    }
    
    if (search && !department_id) {
        query += ' WHERE (e.first_name LIKE ? OR e.last_name LIKE ? OR e.middle_name LIKE ?)';
        const searchParam = `%${search}%`;
        params.push(searchParam, searchParam, searchParam);
    } else if (search && department_id) {
        query += ' AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.middle_name LIKE ?)';
        const searchParam = `%${search}%`;
        params.push(searchParam, searchParam, searchParam);
    }
    
    query += ' ORDER BY e.hire_date DESC';
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    db.get(`
        SELECT 
            e.*,
            d.name as department_name,
            p.name as position_name,
            p.salary as position_salary
        FROM employees e
        JOIN departments d ON e.department_id = d.id
        JOIN positions p ON e.position_id = p.id
        WHERE e.id = ?
    `, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Сотрудник не найден' });
            return;
        }
        res.json(row);
    });
});

app.post('/api/employees', (req, res) => {
    const { first_name, last_name, middle_name, passport_number, phone, email, address, hire_date, department_id, position_id } = req.body;
    
    db.run(
        `INSERT INTO employees (first_name, last_name, middle_name, passport_number, phone, email, address, hire_date, department_id, position_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [first_name, last_name, middle_name, passport_number, phone, email, address, hire_date, department_id, position_id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Сотрудник добавлен' });
        }
    );
});

app.put('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, middle_name, passport_number, phone, email, address, department_id, position_id, status } = req.body;
    
    db.run(
        `UPDATE employees 
         SET first_name = ?, last_name = ?, middle_name = ?, passport_number = ?, phone = ?, email = ?, address = ?, department_id = ?, position_id = ?, status = ?
         WHERE id = ?`,
        [first_name, last_name, middle_name, passport_number, phone, email, address, department_id, position_id, status, id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Данные сотрудника обновлены', changes: this.changes });
        }
    );
});

app.delete('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM employees WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Сотрудник удален', changes: this.changes });
    });
});

// Статистика по отделам
app.get('/api/statistics/departments', (req, res) => {
    db.all(`
        SELECT 
            d.id,
            d.name as department_name,
            COUNT(e.id) as employee_count
        FROM departments d
        LEFT JOIN employees e ON d.id = e.department_id
        GROUP BY d.id, d.name
        ORDER BY employee_count DESC
    `, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// ========== API для приказов ==========
app.get('/api/orders', (req, res) => {
    const { employee_id } = req.query;
    let query = `
        SELECT 
            o.*,
            e.first_name || ' ' || e.last_name as employee_name
        FROM orders o
        JOIN employees e ON o.employee_id = e.id
    `;
    const params = [];
    
    if (employee_id) {
        query += ' WHERE o.employee_id = ?';
        params.push(employee_id);
    }
    
    query += ' ORDER BY o.order_date DESC';
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/orders', (req, res) => {
    const { employee_id, order_type, order_date, order_number, description, previous_department_id, previous_position_id, new_department_id, new_position_id } = req.body;
    
    db.run(
        `INSERT INTO orders (employee_id, order_type, order_date, order_number, description, previous_department_id, previous_position_id, new_department_id, new_position_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [employee_id, order_type, order_date, order_number, description, previous_department_id, previous_position_id, new_department_id, new_position_id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Приказ добавлен' });
        }
    );
});

app.delete('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM orders WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Приказ удален', changes: this.changes });
    });
});

// ========== API для отпусков ==========
app.get('/api/vacations', (req, res) => {
    const { employee_id } = req.query;
    let query = `
        SELECT 
            v.*,
            e.first_name || ' ' || e.last_name as employee_name
        FROM vacations v
        JOIN employees e ON v.employee_id = e.id
    `;
    const params = [];
    
    if (employee_id) {
        query += ' WHERE v.employee_id = ?';
        params.push(employee_id);
    }
    
    query += ' ORDER BY v.start_date DESC';
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.post('/api/vacations', (req, res) => {
    const { employee_id, start_date, end_date, vacation_type, days_count, status, description } = req.body;
    
    db.run(
        `INSERT INTO vacations (employee_id, start_date, end_date, vacation_type, days_count, status, description)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [employee_id, start_date, end_date, vacation_type, days_count, status, description],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Отпуск добавлен' });
        }
    );
});

app.put('/api/vacations/:id', (req, res) => {
    const { id } = req.params;
    const { start_date, end_date, vacation_type, days_count, status, description } = req.body;
    
    db.run(
        `UPDATE vacations 
         SET start_date = ?, end_date = ?, vacation_type = ?, days_count = ?, status = ?, description = ?
         WHERE id = ?`,
        [start_date, end_date, vacation_type, days_count, status, description, id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Отпуск обновлен', changes: this.changes });
        }
    );
});

app.delete('/api/vacations/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM vacations WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Отпуск удален', changes: this.changes });
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
