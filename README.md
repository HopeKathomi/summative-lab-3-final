# Workout Tracker

## Project Description

Workout Tracker is a full-stack fitness tracking application built using Flask and React.

The application allows users to register, log in, and manage their personal workout records. Users can add new workouts, view their workout history, update existing records, and delete workouts.

The backend uses Flask RESTful APIs, SQLAlchemy for database management, SQLite for data storage, and Flask-Bcrypt for password hashing. It also uses session-based authentication to protect user information and workout records.

### Features

- User registration and login.
- Secure password hashing.
- Session-based authentication.
- Create, view, update, and delete workouts.
- View workouts belonging to the logged-in user.
- Paginated workout records (5 workouts per page by default).
- User and workout database relationships.
- React frontend integration through CORS.

## Technologies Used

- Python
- Flask
- Flask-RESTful
- Flask-SQLAlchemy
- Flask-Migrate
- Flask-Bcrypt
- Flask-CORS
- Marshmallow
- SQLite
- React
- JavaScript

## Installation Instructions

### 1. Clone the repository

```bash
git clone <your-repository-url>
```

Navigate into the backend folder:

```bash
cd <your-project-folder>/backend
```

### 2. Install Pipenv

If Pipenv is not installed:

```bash
pip install pipenv
```

### 3. Install dependencies

```bash
pipenv install
```

Activate the virtual environment:

```bash
pipenv shell
```

### 4. Configure Flask

Set the Flask application:

```bash
export FLASK_APP=app.py
```

### 5. Set up the database

Initialize Flask-Migrate:

```bash
flask db init
```

Create the database migration:

```bash
flask db migrate -m "Initial migration"
```

Apply the migration:

```bash
flask db upgrade
```

**Note:** Run `flask db init` only once. For future model changes, use `flask db migrate` and `flask db upgrade`.

### 6. Seed the database

Run the seed file:

```bash
python seed.py
```

The seed file creates two sample users and five sample workouts.

Sample login credentials:

| Username | Password |
|---|---|
| hope | 123456789 |
| kathomi | 123456789 |

**Important:** The seed script deletes existing users and workouts before inserting sample data. Running it again will reset those records.

## Running the Application

Start the Flask backend:

```bash
flask run --port 5000
```

Alternatively:

```bash
python app.py
```

The backend will run at:

```text
http://localhost:5000
```

The React frontend runs at:

```text
http://localhost:5173
```

The Flask backend is configured to allow requests from the React frontend using Flask-CORS.

The React application must include:

```javascript
credentials: "include"
```

in its fetch requests so that session cookies are sent to the backend.

## API Endpoints

Base URL: `http://localhost:5000`

### 1. Home

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Returns a welcome message. |
| GET | `/home` | Returns the same welcome message. |

These endpoints do not require authentication.

### 2. Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/signup` | Registers a new user using a username and password. |
| POST | `/login` | Authenticates an existing user and starts a session. |
| DELETE | `/logout` | Logs out the current user and clears their session. |
| GET | `/check_session` | Checks whether the current user is authenticated. |

Example signup request:

```json
{
  "username": "kinuthia",
  "password": "123456789"
}
```

Example login request:

```json
{
  "username": "kinuthia",
  "password": "123456789"
}
```

### 3. Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | Retrieves all registered users. |
| GET | `/users/<id>` | Retrieves a specific user using their ID. |

These endpoints require authentication.

### 4. Workouts

| Method | Endpoint | Description |
|---|---|---|
| GET | `/workouts` | Retrieves workouts belonging to the logged-in user. |
| POST | `/workouts` | Creates a new workout for the logged-in user. |
| PATCH | `/workouts/<id>` | Updates an existing workout. |
| DELETE | `/workouts/<id>` | Deletes a workout. |

All workout endpoints require authentication.

Example workout creation request:

```json
{
  "date": "2026-12-16",
  "duration_minutes": 45,
  "notes": "Morning running"
}
```

Example workout update request:

```json
{
  "duration_minutes": 60,
  "notes": "Evening training"
}
```

### 5. Workout Pagination

The GET `/workouts` endpoint supports pagination.

Example:

```text
GET /workouts?page=1&per_page=5
```

Parameters:

- `page`: The page number to retrieve.
- `per_page`: Number of workouts displayed per page.

The response contains:

- `workouts`: List of workouts.
- `current_page`: Current page number.
- `pages`: Total number of pages.

## Database Models

### User Model

Stores registered user information.

Fields:

- `id`: Unique user ID.
- `username`: User's unique username.
- `_password_hash`: Securely hashed password.

Relationship:

- One user can have many workouts.

### Workout Model

Stores workout information.

Fields:

- `id`: Unique workout ID.
- `date`: Date of the workout.
- `duration_minutes`: Workout duration in minutes.
- `notes`: Additional workout information.
- `created_at`: Date and time the record was created.
- `user_id`: ID of the user who owns the workout.

Relationship:

- Each workout belongs to one user.

## Testing

No automated test files were included in the supplied project files.

The API can be tested manually using Postman, Insomnia, or curl.

Recommended testing:

1. Register a new user using `/signup`.
2. Log in using `/login`.
3. Check authentication using `/check_session`.
4. Create a workout using `/workouts`.
5. Retrieve workouts using `/workouts`.
6. Update a workout using `/workouts/<id>`.
7. Delete a workout using `/workouts/<id>`.
8. Log out using `/logout`.

Remember to retain and send the session cookie when testing protected endpoints.

## Security Notes

- Passwords are hashed using Flask-Bcrypt.
- Workout records are associated with individual users.
- Users can only update or delete their own workouts.
- Session authentication protects private endpoints.
- The application uses a secret key to manage sessions.

Before deployment, replace the development `SECRET_KEY` with a secure environment-based secret and use a production-ready server.

## Licence
MIT

## Author

Hope Kathomi