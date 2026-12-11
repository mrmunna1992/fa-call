import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";
import "./style.css";

const authClient = createAuthClient(
  "https://ep-soft-queen-bim9eoge.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth",
  { adapter: BetterAuthReactAdapter() }
);

function App() {
  const [mode, setMode] = useState("signin");
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    authClient.getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setMessage(error.message || "সেশন লোড করা যায়নি।");
        setSession(data?.session ? data : data?.user ? data : null);
      })
      .catch(() => active && setMessage("সার্ভারের সঙ্গে সংযোগ করা যায়নি।"));
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = mode === "signup"
        ? await authClient.signUp.email({ email, password, name: name.trim() || email.split("@")[0] })
        : await authClient.signIn.email({ email, password });
      if (result.error) throw new Error(result.error.message || "লগইন করা যায়নি।");
      const current = await authClient.getSession();
      setSession(current.data?.session ? current.data : current.data?.user ? current.data : result.data);
      setMessage(mode === "signup" ? "অ্যাকাউন্ট তৈরি হয়েছে। FA Call-এ স্বাগতম!" : "সফলভাবে লগইন হয়েছে।");
      setPassword("");
    } catch (error) {
      setMessage(error?.message || "কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message || "লগআউট করা যায়নি।");
      setSession(null);
      setMessage("আপনি লগআউট করেছেন।");
    } catch (error) {
      setMessage(error?.message || "লগআউট করা যায়নি।");
    } finally {
      setBusy(false);
    }
  }

  const user = session?.user || session?.data?.user || null;

  return <main className="page">
    <header className="header"><a className="brand" href="#home"><span className="logo">FA</span> FA Call</a><span className="tag">Connect · Talk · Share</span></header>
    <section className="hero" id="home">
      <div className="intro"><div className="eyebrow">সহজ, দ্রুত ও ব্যক্তিগত যোগাযোগ</div><h1>দূরত্ব যতই হোক,<br/><span>কথা হোক কাছাকাছি।</span></h1><p>FA Call-এ নিজের অ্যাকাউন্ট তৈরি করে যোগাযোগের নতুন অভিজ্ঞতার পথে এগিয়ে যান।</p><div className="pills"><span>✓ ইমেইল ও পাসওয়ার্ড</span><span>✓ SMS খরচ নেই</span><span>✓ নিরাপদ সেশন</span></div></div>
      <section className="auth-card">
        {user ? <div className="signed"><div className="user-icon">✓</div><h2>স্বাগতম!</h2><p>আপনি FA Call-এ লগইন করেছেন।</p><div className="user-email">{user.email || email}</div><button onClick={logout} disabled={busy}>{busy ? "অপেক্ষা করুন..." : "লগআউট"}</button></div> : <>
          <div className="tabs"><button className={mode === "signin" ? "active" : ""} onClick={() => {setMode("signin");setMessage("");}}>লগইন</button><button className={mode === "signup" ? "active" : ""} onClick={() => {setMode("signup");setMessage("");}}>নতুন অ্যাকাউন্ট</button></div>
          <h2>{mode === "signup" ? "অ্যাকাউন্ট তৈরি করুন" : "আপনার অ্যাকাউন্টে প্রবেশ করুন"}</h2><p className="sub">আপনার ইমেইল ও পাসওয়ার্ড ব্যবহার করুন।</p>
          <form onSubmit={submit}>
            {mode === "signup" && <label>আপনার নাম<input value={name} onChange={e=>setName(e.target.value)} placeholder="নাম লিখুন" autoComplete="name" /></label>}
            <label>ইমেইল<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" /></label>
            <label>পাসওয়ার্ড<input type="password" required minLength="8" value={password} onChange={e=>setPassword(e.target.value)} placeholder="কমপক্ষে ৮ অক্ষর" autoComplete={mode === "signup" ? "new-password" : "current-password"} /></label>
            <button type="submit" disabled={busy}>{busy ? "অপেক্ষা করুন..." : mode === "signup" ? "অ্যাকাউন্ট তৈরি করুন" : "লগইন করুন"}</button>
          </form>
          <p className="hint">নোট: আপাতত ইমেইল ভেরিফিকেশন বাধ্যতামূলক নয়। শক্তিশালী ও আলাদা পাসওয়ার্ড ব্যবহার করুন।</p>
        </>}
        {message && <div className="message" role="status">{message}</div>}
      </section>
    </section>
    <footer><strong>FA Call</strong><span>আপনার যোগাযোগ, আপনার নিয়ন্ত্রণে · © 2026</span></footer>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);
