# Doctor-Truma

**Веб-орієнтована інформаційна система для автоматизації запису пацієнтів на прийом до лікаря-травматолога.**

Стек: **React 18 + Vite + React Router** на клієнті, **Express + MySQL 8 + JWT** на сервері, усе у **Docker Compose** із **nginx** як reverse-proxy. Розгортається на одному **DigitalOcean Droplet** і доступне за публічною IP-адресою. Після підключення реального домена можна увімкнути HTTPS від Let's Encrypt (інструкція у `DEPLOY.md`).

## Архітектура

```
┌────────────┐     ┌─────────────┐     ┌──────────────┐     ┌────────┐
│  Браузер   │ ──▶ │ nginx :80   │ ──▶ │ frontend     │     │ MySQL  │
│            │     │  reverse    │ ──▶ │ Express :3001│ ──▶ │  8.0   │
└────────────┘     │   proxy     │     └──────────────┘     └────────┘
                   └─────────────┘
```

## Швидкий старт (локально)

```bash
git clone https://github.com/AlexOrd/doctor-truma.git
cd doctor-truma
cp .env.example .env
# відредагуй паролі та JWT_SECRET у .env
docker compose up --build
```

Після старту:
- Клієнт:        http://localhost
- API:           http://localhost/api/health
- MySQL (внутр.) mysql:3306

## Облікові дані

- **Адмін** (статичний, ENV-керований): `admin@doctor-truma.local` / `admin123` (змінюється у `.env`).
- **Пацієнти** реєструються самостійно через UI.

## Структура

```
doctor-truma/
├── docker-compose.yml    # mysql + backend + frontend + nginx
├── .env.example          # шаблон змінних середовища
├── README.md
├── DEPLOY.md             # покрокова інструкція деплою на DigitalOcean
├── nginx/
│   ├── default.conf                  # активний HTTP-конфіг (IP-доступ)
│   └── default.https.conf.example    # шаблон HTTPS для майбутнього домена
├── backend/              # Express API + JWT
│   ├── Dockerfile
│   ├── package.json
│   ├── db/init.sql       # схема + посів даних
│   └── src/
│       ├── server.js, config.js, db.js
│       ├── migrate.js, seed.js   # авто-міграція та посів адміна
│       ├── middleware/auth.js
│       ├── controllers/  (auth / doctors / appointments / admin)
│       └── routes/       (auth / doctors / appointments / admin)
└── frontend/             # React SPA
    ├── Dockerfile
    ├── nginx.conf        # internal SPA serving
    ├── package.json, vite.config.js, index.html
    └── src/
        ├── api/client.js          # axios + JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/  (Header, PrivateRoute, DoctorCard)
        ├── pages/       (Home, Login, Register, Doctors, Booking, MyAppointments, Admin)
        └── styles/      (main.scss + _variables.scss)
```

## REST API

| Метод   | Шлях                            | Захист | Призначення                          |
|---------|---------------------------------|--------|--------------------------------------|
| POST    | `/api/auth/register`            | —      | Реєстрація пацієнта                  |
| POST    | `/api/auth/login`               | —      | Логін (пацієнт або адмін)            |
| GET     | `/api/auth/me`                  | JWT    | Поточний користувач                  |
| GET     | `/api/health`                   | —      | Healthcheck (Docker + nginx)         |
| GET     | `/api/doctors`                  | —      | Список лікарів                       |
| GET     | `/api/doctors/:id`              | —      | Лікар + вільні слоти на 14 днів      |
| POST    | `/api/appointments`             | JWT    | Створити запис                       |
| GET     | `/api/appointments/mine`        | JWT    | Мої записи                           |
| PATCH   | `/api/appointments/:id/cancel`  | JWT    | Скасувати свій запис                 |
| GET     | `/api/admin/appointments`       | admin  | Усі записи в системі                 |
| POST    | `/api/admin/slots`              | admin  | Додати слот для лікаря               |
| DELETE  | `/api/admin/slots/:id`          | admin  | Видалити слот                        |

## Деплой

Дивись [`DEPLOY.md`](./DEPLOY.md) — пошагова інструкція для DigitalOcean.

## Стек технологій

| Шар        | Технологія                               |
|------------|------------------------------------------|
| Клієнт     | React 18, Vite, React Router 6, Axios    |
| Стилі      | SCSS (вкладені селектори, токени)        |
| Сервер     | Node.js 20, Express 4                    |
| База даних | MySQL 8.0 (InnoDB, utf8mb4)              |
| Auth       | JWT (jsonwebtoken) + bcrypt              |
| Контейнери | Docker + Docker Compose                  |
| Reverse-proxy | nginx 1.27                            |
| Хостинг    | DigitalOcean Droplet (Ubuntu 22.04 LTS)  |

## Ліцензія

Навчальний проект (дипломна робота).
