import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";
import "./style.css";

const authClient = createAuthClient(
  "https://ep-soft-queen-bim9eoge.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth",
  { adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: 'include' } }) }
);

function App() {
  const [mode, setMode] = useState("signin");
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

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

  async function googleLogin() {
    setBusy(true);
    setMessage("");
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "https://mrmunna1992.github.io/fa-call/"
      });
      if (result?.error) throw new Error(result.error.message || "Google দিয়ে লগইন করা যায়নি।");
    } catch (error) {
      setMessage(error?.message || "Google লগইনে সমস্যা হয়েছে।");
      setBusy(false);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      let imageUrl = profileImage.trim();
      if (avatarFile) {
        let token = "";
        try {
          const tokenResult = await authClient.token();
          if (!tokenResult?.error) token = tokenResult?.data?.token || "";
        } catch (_) {}
        if (!token) {
          const sessionResult = await authClient.getSession();
          token = sessionResult?.data?.session?.token || sessionResult?.data?.token || "";
        }
        if (!token) throw new Error("লগইন সেশন যাচাই করা যায়নি। আবার লগইন করুন।");
        const uploaded = await fetch("https://br-aged-smoke-biyd006h-avatarupload.compute.c-5.ap-southeast-1.aws.neon.tech/", {
          method: "POST",
          headers: { "content-type": avatarFile.type, "authorization": `Bearer ${token}` },
          body: avatarFile
        });
        const uploadedData = await uploaded.json().catch(() => ({}));
        if (!uploaded.ok) throw new Error(uploadedData.error || "ছবি আপলোড হয়নি। আবার চেষ্টা করুন।");
        imageUrl = uploadedData.publicUrl;
        if (!imageUrl) throw new Error("ছবির ঠিকানা পাওয়া যায়নি। আবার চেষ্টা করুন।");
      }
      const changes = { name: profileName.trim() };
      if (imageUrl) changes.image = imageUrl;
      const result = await authClient.updateUser(changes);
      if (result?.error) throw new Error(result.error.message || "প্রোফাইল আপডেট করা যায়নি।");
      const current = await authClient.getSession();
      setSession(current.data?.session ? current.data : current.data?.user ? current.data : result.data);
      setEditingProfile(false);
      setMessage("আপনার প্রোফাইল আপডেট হয়েছে।");
    } catch (error) {
      setMessage(error?.message || "প্রোফাইল আপডেট করা যায়নি। আবার চেষ্টা করুন।");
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
      <div className="intro"><div className="eyebrow">সহজ, দ্রুত ও ব্যক্তিগত যোগাযোগ</div><h1>দূরত্ব যতই হোক,<br/><span>কথা হোক কাছাকাছি।</span></h1><p>FA Call-এ নিজের অ্যাকাউন্ট তৈরি করে যোগাযোগের নতুন অভিজ্ঞতার পথে এগিয়ে যান।</p><div className="pills"><span>✓ Google দিয়ে লগইন</span><span>✓ SMS খরচ নেই</span><span>✓ নিরাপদ সেশন</span></div></div>
      <section className="auth-card">
        {user ? <div className="signed">
          {editingProfile ? <>
            <h2>আপনার প্রোফাইল</h2><p>নাম পরিবর্তন করুন এবং মোবাইল বা কম্পিউটার থেকে ছবি বাছাই করুন।</p>
            <form onSubmit={saveProfile} className="profile-form">
              <label>আপনার নাম<input required maxLength="80" value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="আপনার নাম" /></label>
              <label>প্রোফাইল ছবি (JPG, PNG, WebP)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0] || null;if(file && file.size>5*1024*1024){setMessage("ছবির আকার ৫ MB-এর কম হতে হবে।");e.target.value="";return;}setAvatarFile(file);setAvatarPreview(file?URL.createObjectURL(file):"");setProfileImage("");}} /></label>
              {(avatarPreview || profileImage) && <img className="profile-preview" src={avatarPreview || profileImage} alt="প্রোফাইল ছবির প্রিভিউ" onError={e=>{e.currentTarget.style.display="none";}} />}
              <button type="submit" disabled={busy}>{busy ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ"}</button>
              <button type="button" className="secondary-action" onClick={()=>setEditingProfile(false)} disabled={busy}>ফিরে যান</button>
            </form>
          </> : <>
            {user.image ? <img className="profile-avatar" src={user.image} alt="প্রোফাইল ছবি" /> : <div className="user-icon">{(user.name || user.email || "F").charAt(0).toUpperCase()}</div>}
            <h2>স্বাগতম!</h2><p>আপনি FA Call-এ লগইন করেছেন।</p>
            <div className="user-email">{user.name || user.email || "Google ব্যবহারকারী"}</div>
            <button onClick={()=>{setProfileName(user.name || "");setProfileImage(user.image || "");setAvatarFile(null);setAvatarPreview("");setEditingProfile(true);setMessage("");}}>প্রোফাইল সম্পাদনা</button>
            <button className="secondary-action" onClick={logout} disabled={busy}>{busy ? "অপেক্ষা করুন..." : "লগআউট"}</button>
          </>}
        </div> : <>
          <h2>FA Call-এ প্রবেশ করুন</h2><p className="sub">বিনামূল্যে Google অ্যাকাউন্ট দিয়ে শুরু করুন।</p>
          <button type="button" onClick={googleLogin} disabled={busy}>{busy ? "অপেক্ষা করুন..." : "Google দিয়ে চালিয়ে যান"}</button>
          <div className="tabs" style={{marginTop:20}}><button className={mode === "signin" ? "active" : ""} onClick={() => {setMode("signin");setMessage("");}}>ইমেইল লগইন</button><button className={mode === "signup" ? "active" : ""} onClick={() => {setMode("signup");setMessage("");}}>নতুন অ্যাকাউন্ট</button></div>
          <p className="sub">বিকল্প হিসেবে ইমেইল ও পাসওয়ার্ড ব্যবহার করতে পারেন।</p>
          <form onSubmit={submit}>
            {mode === "signup" && <label>আপনার নাম<input value={name} onChange={e=>setName(e.target.value)} placeholder="নাম লিখুন" autoComplete="name" /></label>}
            <label>ইমেইল<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" /></label>
            <label>পাসওয়ার্ড<input type="password" required minLength="8" value={password} onChange={e=>setPassword(e.target.value)} placeholder="কমপক্ষে ৮ অক্ষর" autoComplete={mode === "signup" ? "new-password" : "current-password"} /></label>
            <button type="submit" disabled={busy}>{busy ? "অপেক্ষা করুন..." : mode === "signup" ? "অ্যাকাউন্ট তৈরি করুন" : "লগইন করুন"}</button>
          </form>
          <p className="hint">Google লগইনে SMS খরচ নেই। ইমেইল/পাসওয়ার্ড বিকল্পও রাখা হয়েছে।</p>
        </>}
        {message && <div className="message" role="status">{message}</div>}
      </section>
    </section>
    <footer><strong>FA Call</strong><span>আপনার যোগাযোগ, আপনার নিয়ন্ত্রণে · © 2026</span></footer>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);
