import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import TaskBoard from "./components/TaskBoard";
import Login from "./components/Login";

export default function App() {
  const [user, setUser] = useState(null);

  // Check current session and subscribe to auth changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Logout function
  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  // If not logged in, show Login page
  if (!user) {
    return <Login setUser={setUser} />;
  }

  // Logged in: show TaskBoard and Logout button
  return (
    <>
      <div style={{ padding: "10px", display: "flex", justifyContent: "flex-end" }}>
        <button className="add-btn logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
      <TaskBoard user={user} />
    </>
  );
}
