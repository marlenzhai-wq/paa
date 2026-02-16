# Система управления отделом кадров

Полнофункциональная система для автоматизации учета сотрудников организации с веб-интерфейсом.

## Возможности

- ✅ Управление сотрудниками (добавление, редактирование, удаление)
- ✅ Управление отделами и должностями (полный CRUD)
- ✅ Учет приказов (прием, увольнение, перевод)
- ✅ Управление отпусками
- ✅ Статистика по отделам на Dashboard
- ✅ Поиск и фильтрация сотрудников
- ✅ Сортировка по дате приема и другим полям
- ✅ Пагинация для больших списков
- ✅ Валидация форм
- ✅ Уведомления об операциях
- ✅ Адаптивный дизайн
- ✅ Современный React интерфейс с роутингом

## Структура базы данных

### Таблицы:
- **departments** - Отделы
- **positions** - Должности
- **employees** - Сотрудники
- **orders** - Приказы
- **vacations** - Отпуска

### Связи:
- Один отдел → много сотрудников (1:M)
- Одна должность → много сотрудников (1:M)
- Один сотрудник → много приказов (1:M)
- Один сотрудник → много отпусков (1:M)

## Установка и запуск

### 1. Установка зависимостей

```bash
npm install
```

### 2. Инициализация базы данных

```bash
npm run init-db
```

Это создаст базу данных SQLite с тестовыми данными.

### 3. Запуск backend сервера

В одном терминале:

```bash
npm start
```

Или для разработки с автоперезагрузкой:

```bash
npm run dev
```

Backend будет доступен на http://localhost:3000

### 4. Запуск frontend (React)

В другом терминале:

```bash
npm run client
```

Frontend будет доступен на http://localhost:5173

### 5. Открыть в браузере

Откройте http://localhost:5173 в браузере для работы с React приложением

## API Endpoints

### Сотрудники
- `GET /api/employees` - Список всех сотрудников
- `GET /api/employees/:id` - Получить сотрудника по ID
- `POST /api/employees` - Добавить сотрудника
- `PUT /api/employees/:id` - Обновить сотрудника
- `DELETE /api/employees/:id` - Удалить сотрудника

### Отделы
- `GET /api/departments` - Список отделов
- `POST /api/departments` - Добавить отдел
- `PUT /api/departments/:id` - Обновить отдел
- `DELETE /api/departments/:id` - Удалить отдел

### Должности
- `GET /api/positions` - Список должностей
- `POST /api/positions` - Добавить должность
- `PUT /api/positions/:id` - Обновить должность
- `DELETE /api/positions/:id` - Удалить должность

### Приказы
- `GET /api/orders` - Список приказов
- `POST /api/orders` - Добавить приказ
- `DELETE /api/orders/:id` - Удалить приказ

### Отпуска
- `GET /api/vacations` - Список отпусков
- `POST /api/vacations` - Добавить отпуск
- `PUT /api/vacations/:id` - Обновить отпуск
- `DELETE /api/vacations/:id` - Удалить отпуск

### Статистика
- `GET /api/statistics/departments` - Статистика по отделам

## SQL Операции

Все основные SQL операции реализованы:
- ✅ INSERT (добавление)
- ✅ UPDATE (изменение)
- ✅ DELETE (удаление)
- ✅ SELECT с JOIN (список сотрудников с должностями)
- ✅ COUNT (подсчет сотрудников в отделе)
- ✅ ORDER BY (сортировка по дате приема)
- ✅ Поиск по отделу

## Технические особенности

- ✅ PRIMARY KEY и FOREIGN KEY
- ✅ NOT NULL ограничения
- ✅ Индексы для ускорения поиска
- ✅ Каскадное удаление для приказов и отпусков
- ✅ CHECK ограничения для валидации данных

## Структура проекта

```
eres/
├── database/
│   ├── schema.sql          # Схема базы данных
│   ├── init_data.sql       # Начальные данные
│   ├── queries.sql          # Примеры SQL запросов
│   ├── init.js             # Скрипт инициализации БД
│   └── hr_database.db      # SQLite база данных (создается автоматически)
├── src/
│   ├── components/         # React компоненты
│   │   ├── Layout.jsx      # Основной layout с навигацией
│   │   ├── EmployeeModal.jsx
│   │   ├── DepartmentModal.jsx
│   │   ├── PositionModal.jsx
│   │   ├── OrderModal.jsx
│   │   ├── VacationModal.jsx
│   │   └── Pagination.jsx
│   ├── pages/              # Страницы приложения
│   │   ├── Dashboard.jsx
│   │   ├── Employees.jsx
│   │   ├── Departments.jsx
│   │   ├── Positions.jsx
│   │   ├── Orders.jsx
│   │   └── Vacations.jsx
│   ├── services/           # API сервисы
│   │   └── api.js
│   ├── context/            # React Context
│   │   └── NotificationContext.jsx
│   ├── App.jsx             # Главный компонент
│   ├── main.jsx            # Точка входа
│   └── index.css           # Глобальные стили
├── public/
│   └── favicon.svg         # Иконка приложения
├── server.js               # Express сервер (backend)
├── vite.config.js          # Конфигурация Vite
├── index.html              # HTML шаблон
├── package.json            # Зависимости
└── README.md               # Документация
```

## Используемые технологии

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: React 18, React Router, Axios
- **Build Tool**: Vite
- **API**: RESTful API

## Лицензия

ISC
