import { useEffect, useState } from "react";

// 1. Send requests to Flask
async function request(path, method = "GET", body = null) {
  const response = await fetch(`http://localhost:5000${path}`, {
    method: method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : null
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export default function App() {

  // 2. Store application data
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");

  const [authForm, setAuthForm] = useState({
    username: "",
    password: ""
  });

  const [workouts, setWorkouts] = useState([]);

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    duration_minutes: 30,
    notes: ""
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);


  // 3. Check if user is logged in
  useEffect(() => {
    async function checkLogin() {
      try {
        const data = await request("/check_session");

        if (data.authenticated) {
          setUser(data.user);
        }
      } catch (err) {
        setError(err.message);
      }
    }

    checkLogin();
  }, []);


  // 4. Get workouts from Flask
  async function loadWorkouts(currentPage = 1) {
    try {
      const data = await request(
        `/workouts?page=${currentPage}&per_page=5`
      );

      setWorkouts(data.workouts);
      setPage(data.current_page);
      setPages(Math.max(data.pages, 1));

    } catch (err) {
      setError(err.message);
    }
  }


  // 5. Load workouts when user logs in
  useEffect(() => {
    if (user) {
      loadWorkouts(1);
    } else {
      setWorkouts([]);
    }
  }, [user]);


  // 6. Update login and registration fields
  function handleAuthChange(event) {
    setAuthForm({
      ...authForm,
      [event.target.name]: event.target.value
    });
  }


  // 7. Login or register
  async function handleAuth(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setBusy(true);

    try {
      let endpoint = "/login";

      if (authMode === "register") {
        endpoint = "/signup";
      }

      const data = await request(endpoint, "POST", authForm);

      setUser(data.user);

      setAuthForm({
        username: "",
        password: ""
      });

      setMessage(data.message || "Successful!");

    } catch (err) {
      setError(err.message);
    }

    setBusy(false);
  }


  // 8. Logout
  async function logout() {
    try {
      await request("/logout", "DELETE");

      setUser(null);
      setMessage("You have logged out.");

    } catch (err) {
      setError(err.message);
    }
  }


  // 9. Update workout form fields
  function handleWorkoutChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }


  // 10. Add or update a workout
  async function handleWorkoutSubmit(event) {
    event.preventDefault();

    const workoutData = {
      date: form.date,
      duration_minutes: Number(form.duration_minutes),
      notes: form.notes
    };

    try {
      if (editingId) {
        await request(
          `/workouts/${editingId}`,
          "PATCH",
          workoutData
        );

        setMessage("Workout updated.");

      } else {
        await request("/workouts", "POST", workoutData);

        setMessage("Workout created.");
      }

      // Clear the form
      setEditingId(null);

      setForm({
        date: new Date().toISOString().slice(0, 10),
        duration_minutes: 30,
        notes: ""
      });

      loadWorkouts(1);

    } catch (err) {
      setError(err.message);
    }
  }


  // 11. Edit a workout
  function editWorkout(workout) {
    setEditingId(workout.id);

    setForm({
      date: workout.date,
      duration_minutes: workout.duration_minutes,
      notes: workout.notes || ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }


  // 12. Cancel editing
  function cancelEdit() {
    setEditingId(null);

    setForm({
      date: new Date().toISOString().slice(0, 10),
      duration_minutes: 30,
      notes: ""
    });
  }


  // 13. Delete a workout
  async function deleteWorkout(id) {
    if (!window.confirm("Delete this workout?")) {
      return;
    }

    try {
      await request(`/workouts/${id}`, "DELETE");

      setMessage("Workout deleted.");

      loadWorkouts(page);

    } catch (err) {
      setError(err.message);
    }
  }


  // 14. Display the application
  return (
    <main className="page-shell">

      {/* Header */}
      <header className="topbar">
        <div>
          <p className="eyebrow">PERSONAL FITNESS</p>
          <h1>Workout Tracker</h1>
        </div>

        {user && (
          <div className="user-area">
            <span>Hi, {user.username}</span>

            <button
              className="button button-quiet"
              onClick={logout}
            >
              Log out
            </button>
          </div>
        )}
      </header>


      {/* Messages */}
      {message && (
        <div className="notice success">{message}</div>
      )}

      {error && (
        <div className="notice error">{error}</div>
      )}


      {/* Login and registration */}
      {!user ? (

        <section className="auth-card">

          <p className="eyebrow">WELCOME</p>

          <h2>
            {authMode === "login"
              ? "Sign in to your account"
              : "Create your account"}
          </h2>

          <p className="muted">
            Your workouts are private to your account.
          </p>

          <form onSubmit={handleAuth} className="form-stack">

            <label>
              Username

              <input
                name="username"
                value={authForm.username}
                onChange={handleAuthChange}
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                name="password"
                value={authForm.password}
                onChange={handleAuthChange}
                minLength="8"
                required
              />
            </label>

            <button
              className="button button-primary"
              disabled={busy}
            >
              {busy
                ? "Please wait..."
                : authMode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>

          </form>

          <p className="switch-auth">

            {authMode === "login"
              ? "New here?"
              : "Already registered?"}

            {" "}

            <button
              className="text-button"
              type="button"
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                );

                setError("");
              }}
            >
              {authMode === "login"
                ? "Create an account"
                : "Sign in"}
            </button>

          </p>

        </section>

      ) : (

        <>

          {/* Dashboard */}
          <section className="intro">

            <div>
              <p className="eyebrow">YOUR ACTIVITY</p>

              <h2>Make every session count.</h2>

              <p className="muted">
                Add a workout and keep track of your progress.
              </p>
            </div>

            <div className="stat-card">
              <span className="muted">
                Workouts on this page
              </span>

              <strong>{workouts.length}</strong>
            </div>

          </section>


          <section className="content-grid">

            {/* Workout form */}
            <form
              className="panel form-stack"
              onSubmit={handleWorkoutSubmit}
            >

              <div>
                <p className="eyebrow">
                  {editingId ? "EDIT ENTRY" : "NEW ENTRY"}
                </p>

                <h2>
                  {editingId ? "Update workout" : "Log a workout"}
                </h2>
              </div>


              <label>
                Date

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleWorkoutChange}
                  required
                />
              </label>


              <label>
                Duration (minutes)

                <input
                  type="number"
                  name="duration_minutes"
                  min="1"
                  max="1440"
                  value={form.duration_minutes}
                  onChange={handleWorkoutChange}
                  required
                />
              </label>


              <label>
                Notes

                <textarea
                  name="notes"
                  rows="4"
                  maxLength="500"
                  value={form.notes}
                  onChange={handleWorkoutChange}
                  placeholder="What did you work on?"
                />
              </label>


              <button className="button button-primary">
                {editingId ? "Save changes" : "Add workout"}
              </button>


              {editingId && (
                <button
                  type="button"
                  className="button button-quiet"
                  onClick={cancelEdit}
                >
                  Cancel editing
                </button>
              )}

            </form>


            {/* Workout history */}
            <section className="panel">

              <div className="section-heading">

                <div>
                  <p className="eyebrow">WORKOUT HISTORY</p>
                  <h2>Your workouts</h2>
                </div>

                <span className="muted small">
                  Page {page} of {pages}
                </span>

              </div>


              {workouts.length === 0 ? (

                <div className="empty-state">

                  <span className="empty-icon">＋</span>

                  <h3>No workouts yet</h3>

                  <p className="muted">
                    Your first workout will appear here.
                  </p>

                </div>

              ) : (

                <div className="workout-list">

                  {workouts.map((workout) => (

                    <article
                      className="workout-item"
                      key={workout.id}
                    >

                      <div className="workout-date">

                        <span className="date-dot" />

                        <span>
                          {new Date(
                            `${workout.date}T00:00:00`
                          ).toLocaleDateString()}
                        </span>

                      </div>


                      <h3>
                        {workout.duration_minutes} minute session
                      </h3>

                      <p className="muted">
                        {workout.notes || "No notes added."}
                      </p>


                      <div className="item-actions">

                        <button
                          type="button"
                          className="text-button"
                          onClick={() => editWorkout(workout)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="text-button danger-text"
                          onClick={() => deleteWorkout(workout.id)}
                        >
                          Delete
                        </button>

                      </div>

                    </article>

                  ))}

                </div>

              )}


              {/* Pagination */}
              <div className="pagination">

                <button
                  type="button"
                  className="button button-quiet"
                  disabled={page <= 1}
                  onClick={() => loadWorkouts(page - 1)}
                >
                  ← Previous
                </button>


                <span className="muted small">
                  {page} / {pages}
                </span>


                <button
                  type="button"
                  className="button button-quiet"
                  disabled={page >= pages}
                  onClick={() => loadWorkouts(page + 1)}
                >
                  Next →
                </button>

              </div>

            </section>

          </section>

        </>
      )}


      <footer>
        Workout Tracker · Moringa · Module 5
      </footer>

    </main>
  );
}
