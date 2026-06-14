# Розгортання Doctor-Truma на DigitalOcean (IP-only)

Поточний варіант розгортання: один Droplet, доступ за публічною IP-адресою без домену та SSL. Це підходить для тестування і захисту дипломної роботи. Після того, як буде куплено домен, перехід на HTTPS описано в розділі **«Майбутнє: HTTPS + домен»** наприкінці.

---

## 1. Створення Droplet

1. Залогінитись у [DigitalOcean](https://cloud.digitalocean.com/) → **Create → Droplet**.
2. **Регіон:** Frankfurt 1 (FRA1) — найближчий до України.
3. **Образ:** Ubuntu 22.04 LTS x64.
4. **План:** Basic / Regular CPU, **2 GB RAM / 1 vCPU / 50 GB SSD** (≈$12/міс).
5. **Аутентифікація:** SSH-ключ. Якщо ще немає — згенеруй:
   ```bash
   ssh-keygen -t ed25519 -C "your-email@example.com"
   cat ~/.ssh/id_ed25519.pub   # додай у "SSH Keys" у DO
   ```
6. **Hostname:** `doctor-truma-prod`.
7. Натиснути **Create Droplet**. Через хвилину з'явиться публічна IPv4-адреса — наприклад `165.232.123.45`. **Запам'ятай її — це адреса твого сайту.**

## 2. Перше підключення та оновлення

```bash
ssh root@165.232.123.45         # підстав свою IP-адресу
apt update && apt upgrade -y
```

## 3. Установка Docker + Docker Compose + Git

```bash
apt install -y docker.io docker-compose-plugin git ufw curl

systemctl enable --now docker

# Перевірка
docker --version
docker compose version
git --version
```

## 4. Налаштування фаєрволу

```bash
ufw allow OpenSSH      # 22
ufw allow http         # 80
ufw --force enable
ufw status
```

> SSL-порт 443 поки не відкриваємо — він знадобиться, коли додамо HTTPS.

## 5. Клонування репозиторію

```bash
mkdir -p /opt && cd /opt
git clone https://github.com/AlexOrd/doctor-truma.git
cd doctor-truma
```

## 6. Налаштування змінних середовища

```bash
cp .env.example .env
nano .env
```

Обов'язково замінити такі значення:

| Змінна               | Що замінити                                                      |
|----------------------|------------------------------------------------------------------|
| `MYSQL_ROOT_PASSWORD`| Згенерувати: `openssl rand -base64 24`                           |
| `MYSQL_PASSWORD`     | Згенерувати: `openssl rand -base64 24`                           |
| `JWT_SECRET`         | Дуже довгий випадковий рядок: `openssl rand -hex 48`             |
| `ADMIN_PASSWORD`     | Власний надійний пароль для входу в адмінку                      |
| `ADMIN_EMAIL`        | Email, з яким будеш заходити як адмін (наприклад `admin@local`)  |

Зберегти: `Ctrl+O`, `Enter`, `Ctrl+X`.

## 7. Перший запуск стека

```bash
cd /opt/doctor-truma
docker compose up -d --build
```

Перший білд триває 3–5 хвилин (тягне MySQL, Node, nginx-alpine, виконує `npm install`). Подальші запуски — секунди.

Перевірити, що всі чотири контейнери запущені:

```bash
docker compose ps
```

Очікуваний результат:

```
NAME                          STATUS             PORTS
doctor-truma-mysql-1          Up (healthy)
doctor-truma-backend-1        Up                 3001/tcp
doctor-truma-frontend-1       Up                 80/tcp
doctor-truma-nginx-1          Up                 0.0.0.0:80->80/tcp
```

## 8. Перевірка роботи

З локальної машини відкрити у браузері:

- **http://165.232.123.45/** → має завантажитись головна сторінка Doctor-Truma.
- **http://165.232.123.45/api/health** → JSON-відповідь:
  ```json
  {"status":"ok","db":"reachable"}
  ```

З сервера:

```bash
curl http://localhost/api/health
docker compose logs -f backend     # логи API (Ctrl+C для виходу)
```

## 9. Перший вхід як адмін

1. Відкрити http://165.232.123.45/login.
2. Email: значення `ADMIN_EMAIL` з `.env` (за замовчуванням `admin@doctor-truma.local`).
3. Password: значення `ADMIN_PASSWORD` з `.env`.
4. Після входу — редирект на `/admin` зі списком усіх записів.

## 10. Реєстрація пацієнта (тест-флоу)

1. Відкрити http://165.232.123.45/register.
2. Заповнити форму → редирект на `/doctors`.
3. Клікнути «Записатися» на картці лікаря.
4. Обрати слот, ввести причину візиту → «Підтвердити запис».
5. Перевірити запис на сторінці «Мої записи».

---

## Часті проблеми

### Контейнер backend постійно перезапускається

```bash
docker compose logs backend --tail 50
```

Найчастіша причина: некоректний `.env` (порожній `JWT_SECRET` або паролі MySQL не співпадають). Виправити, потім:

```bash
docker compose down
docker compose up -d
```

### Порт 80 зайнятий (Apache/інший nginx)

```bash
ss -tlnp | grep ':80'
systemctl stop apache2  ||  systemctl disable --now apache2
```

### Хочу повністю обнулити базу даних

```bash
docker compose down -v   # -v видаляє volume mysql_data
docker compose up -d
```

### Як подивитись список адмінів у БД

```bash
docker compose exec mysql mysql -u root -p"$MYSQL_ROOT_PASSWORD" doctor_truma \
  -e "SELECT id, email, role FROM users WHERE role='admin';"
```

---

## Оновлення додатку

```bash
cd /opt/doctor-truma
git pull
docker compose build backend frontend
docker compose up -d backend frontend
```

Дані MySQL зберігаються у volume `mysql_data`, тому оновлення не призводить до втрати записів.

---

## Майбутнє: HTTPS + домен

Коли буде куплений домен:

1. **DNS:** у панелі реєстратора додати запис A для бажаного субдомена (наприклад, `doctor-truma.example.com`) → IP Droplet.
2. **Відкрити порт 443:**
   ```bash
   ufw allow https
   ```
3. **Розкоментувати certbot** у `docker-compose.yml` і **замінити** `nginx/default.conf` на адаптовану копію `nginx/default.https.conf.example`, де підставити свій домен замість `YOUR-DOMAIN.com`.
4. **Запустити стек спочатку без TLS-конфігу** (щоб certbot міг пройти ACME-челендж) та виконати:
   ```bash
   docker compose run --rm certbot certonly \
     --webroot --webroot-path=/var/www/certbot \
     -d doctor-truma.example.com \
     --email you@example.com --agree-tos --no-eff-email
   ```
5. **Підмінити nginx-конфіг назад** на повну HTTPS-версію та перезапустити:
   ```bash
   docker compose restart nginx
   docker compose up -d certbot
   ```
6. Перевірити: https://doctor-truma.example.com/ і SSL-grade на https://www.ssllabs.com/ssltest/ — має бути не нижче **A**.

---

## Корисні команди

| Дія                       | Команда                                       |
|---------------------------|-----------------------------------------------|
| Логи всіх сервісів        | `docker compose logs -f`                      |
| Логи backend              | `docker compose logs -f backend`              |
| Рестарт окремого сервісу  | `docker compose restart backend`              |
| Зупинити стек             | `docker compose down`                         |
| MySQL CLI                 | `docker compose exec mysql mysql -u root -p`  |
| Очистити невикористане    | `docker system prune -af`                     |
