# Task API

A RESTful task management API built with Node.js, Express and PostgreSQL. Users can register, log in and manage their own tasks. Admins can view tasks across all users.

## Live

- API base URL: https://task-api-tcju.onrender.com
- Frontend: https://task-client-fawn.vercel.app ([task-client](https://github.com/ranaabdulraqeeb/task-client))

> The API runs on a free plan and goes to sleep after 15 minutes without traffic. The first request after that can take up to a minute.


## Tech Stack

- Node.js (ES Modules)
- Express 5
- PostgreSQL (`pg`), hosted on Neon
- JWT authentication (`jsonwebtoken`)
- Password hashing (`bcrypt`)
- Security: `helmet`, `cors`, `express-rate-limit`
- Dev tooling: `nodemon`
- Deployed on Render

## Features

- User registration and login with hashed passwords and JWT tokens
- Role-based access control (`user` and `admin`)
- Task CRUD with ownership checks: users can only access their own tasks
- Task status (`todo`, `in-progress`, `done`) enforced by a database `CHECK` constraint
- Optional due dates
- Filtering by status, sorting, and pagination on a user's task list
- Task statistics per user
- Admin endpoint to list all tasks with the owner's email
- Login rate limiting (5 attempts per 15 minutes)
- Input validation on all client-supplied data, and parameterized SQL queries

## Project Structure

```
src/
├── config/        # database connection
├── routes/        # route definitions
├── controllers/   # request/response handling and validation
├── services/      # database queries and business logic
├── middleware/    # authMiddleware, authorizeRoles, rate limiter
└── app.js
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create the database

Create a PostgreSQL database (locally, named `task_api`, or on a host such as Neon), then create the tables:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(60) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in-progress', 'done')),
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in the values:

```
PORT=5001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_api
DB_USER=postgres
DB_PASSWORD=your_password
DB_SSL=false
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
| `TRUST_PROXY` | Number of proxies in front of the server, used to read the real client IP for rate limiting. `1` locally. On Render the measured value is `3`. |
```

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on. Hosts such as Render set this automatically. Defaults to `5001`. |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | PostgreSQL connection details |
| `DB_SSL` | `true` for hosted databases such as Neon, `false` for a local database |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `CLIENT_URL` | The one frontend URL allowed by CORS (no trailing slash) |

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Run the server

```bash
npm run dev     # development, restarts on file changes
npm start       # production
```

The API runs at `http://localhost:5001`.

### 5. Create an admin (optional)

Roles are never accepted from the client. Register a user normally, then promote them in the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

Log in again afterwards, because the role is stored inside the JWT.

## API Endpoints

Protected routes need the header `Authorization: Bearer <token>`.

| Method | URL              | Access    | Description                              |
| ------ | ---------------- | --------- | ---------------------------------------- |
| POST   | `/auth/register` | Public    | Register a new user                      |
| POST   | `/auth/login`    | Public    | Log in and receive a JWT                 |
| GET    | `/auth/me`       | Logged in | Get the current user                     |
| POST   | `/tasks`         | Logged in | Create a task                            |
| GET    | `/tasks`         | Logged in | List your tasks (filter, sort, paginate) |
| GET    | `/tasks/stats`   | Logged in | Task counts by status                    |
| GET    | `/tasks/:id`     | Logged in | Get one of your tasks                    |
| PATCH  | `/tasks/:id`     | Logged in | Partially update a task                  |
| DELETE | `/tasks/:id`     | Logged in | Delete a task                            |
| GET    | `/admin/tasks`   | Admin     | List all tasks with owner email (newest first, no filters yet) |

### Query parameters for `GET /tasks`

| Parameter | Values                            | Default      |
| --------- | --------------------------------- | ------------ |
| `status`  | `todo`, `in-progress`, `done`     | all          |
| `sort`    | `created_at`, `due_date`, `title` | `created_at` |
| `order`   | `asc`, `desc`                     | `desc`       |
| `page`    | integer, 1 or more                | `1`          |
| `limit`   | integer, 1 to 50                  | `10`         |

Example:

```
GET /tasks?status=todo&sort=due_date&order=asc&page=1&limit=5
```

Response:

```json
{
  "page": 1,
  "limit": 5,
  "total": 4,
  "totalPages": 1,
  "count": 4,
  "tasks": []
}
```

Tasks without a due date are always listed last when sorting by `due_date`.

## Request Examples

Register:

```json
POST /auth/register
{
  "name": "Raqeeb",
  "email": "raqeeb@mail.com",
  "password": "mypassword123"
}
```

Create a task (`description` and `due_date` are optional):

```json
POST /tasks
{
  "title": "Finish assignment",
  "description": "Software Engineering",
  "due_date": "2026-12-20"
}
```

`due_date` must be in `YYYY-MM-DD` format, otherwise the API returns `400`.

Update a task (send only the fields you want to change):

```json
PATCH /tasks/1
{
  "status": "done",
  "due_date": "2026-12-20"
}
```

## Deployment

- **Database:** [Neon](https://neon.com) PostgreSQL (free plan). The tables were created with the SQL above in the Neon SQL Editor.
- **API:** [Render](https://render.com) web service (free plan)
  - Build command: `npm install`
  - Start command: `npm start`
  - Environment variables: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL=true`, `JWT_SECRET`, `CLIENT_URL` (the Vercel URL of the frontend). `PORT` is provided by Render.
- **Frontend:** [task-client](https://github.com/ranaabdulraqeeb/task-client) on Vercel

Secrets live only in the host's environment settings and in the local `.env` file, which is never committed.

## Security Notes

- Passwords are hashed with bcrypt and never returned by the API.
- The user id always comes from the verified token, never from the request body.
- Every task query filters by `user_id`, so another user's task and a missing task both return `404`.
- Login errors are generic (`Invalid email or password`) to prevent user enumeration.
- Sort columns are chosen from a whitelist, and all values go through parameterized queries.
- CORS allows only the single origin set in `CLIENT_URL`.

## Known Limitations

- `GET /admin/tasks` has no filtering, sorting or pagination yet.
- No automated tests yet.
- The free hosting plan sleeps after inactivity, so the first request can be slow.