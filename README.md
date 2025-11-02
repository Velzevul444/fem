## Сайт ресторана "Смерть в ляшках фембойчика"

Функционал:
- Авторизация: регистрация и вход (JWT)
- Меню и предзаказ блюд с дневным лимитом
- Бронирование столиков (видимость занятых слотов для всех)

### Требования
- .NET 8 SDK
- SQL Server (локально или в контейнере)

### Настройка БД
1. Откройте `server/Sql/schema.sql` и выполните скрипт в SQL Server (создаст БД `FemRestaurant`, таблицы и тестовые данные).
2. В `server/appsettings.json` обновите `ConnectionStrings:Default` под ваш SQL Server и задайте безопасный `Jwt:Secret` (длинная случайная строка).

### Запуск бэкенда
```
cd server
dotnet restore
dotnet run --urls http://localhost:5000
```
Откроется Swagger: `http://localhost:5000/swagger`.

### Запуск фронтенда
Откройте файл `web/index.html` прямо в браузере или поднимите статический сервер.

В `index.html` переменная `window.API_BASE` указывает на `http://localhost:5000`.

### Основные эндпоинты
- POST `/api/auth/register` { email, password }
- POST `/api/auth/login` { email, password }
- GET `/api/menu`
- GET `/api/menu/availability?date=YYYY-MM-DD`
- POST `/api/preorders` (JWT) { menuItemId, forDate: YYYY-MM-DD, quantity }
- POST `/api/reservations` (JWT) { tableId, reservedAtUtc: ISO, durationMin }
- GET `/api/reservations?tableId=1&dateUtc=ISO`

### Примечания
- Дата/время используются в UTC.
- Лимиты блюд считаются на дату предзаказа.
- Пересечения бронирований по одному столику запрещены.


