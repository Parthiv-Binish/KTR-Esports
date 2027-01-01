"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Check, LoaderCircle, ShieldCheck, UserRound } from "lucide-react";

type Profile = { displayName: string; freeFireIgn: string | null; freeFireUid: string | null; avatarUrl: string | null; bio: string | null };
export function ProfileEditor({ initialProfile, role }: { initialProfile: Profile; role: string }) {
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [ign, setIgn] = useState(initialProfile.freeFireIgn ?? "");
  const [uid, setUid] = useState(initialProfile.freeFireUid ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl ?? "");
  const [bio, setBio] = useState(initialProfile.bio ?? "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, freeFireIgn: ign || null, freeFireUid: uid || null, avatarUrl: avatarUrl || null, bio: bio || null }),
      });
      const result = await response.json();
      if (!response.ok) setError(result.error ?? "Unable to save your profile.");
      else setMessage("Your player profile has been saved.");
    } catch { setError("Connection issue. Please try again."); }
    finally { setPending(false); }
  }

  return (
    <div className="module-page profile-page">
      <div className="page-kicker">PLAYER ACCOUNT / PROFILE</div>
      <h1>Your player identity.</h1>
      <p className="module-intro">Keep your Free Fire identity accurate. Your IGN and UID will be used across tournament registrations and match records.</p>
      <div className="profile-layout">
        <section className="profile-summary"><div className="profile-large-avatar" style={avatarUrl?{backgroundImage:`url(${avatarUrl})`,backgroundSize:"cover",backgroundPosition:"center"}:undefined}>{!avatarUrl&&<UserRound size={27}/>}</div><span className="profile-role"><ShieldCheck size={13} /> {role.toUpperCase().replace("_", " ")}</span><h2>{displayName}</h2><p>Kanthari Gaming player account</p><div className="profile-summary-line"><span>ACCOUNT TYPE</span><strong>{role.toUpperCase().replace("_", " ")}</strong></div></section>
        <form className="profile-form" onSubmit={save}>
          <div className="profile-form-heading"><div><span className="page-kicker">PROFILE DETAILS</span><h2>Player information</h2></div><span className="meta-chip">PRIVATE ACCOUNT SETTINGS</span></div>
          <label htmlFor="displayName">Display name</label><input id="displayName" required minLength={2} maxLength={60} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <div className="profile-two-col"><div><label htmlFor="ign">Free Fire IGN</label><input id="ign" maxLength={40} value={ign} onChange={(e) => setIgn(e.target.value)} placeholder="In-game name" /></div><div><label htmlFor="uid">Free Fire UID</label><input id="uid" inputMode="numeric" pattern="[0-9]{6,20}" value={uid} onChange={(e) => setUid(e.target.value)} placeholder="6–20 digit UID" /></div></div>
          <label htmlFor="avatarUrl">Avatar image URL <span className="optional-label">OPTIONAL</span></label><input id="avatarUrl" type="url" maxLength={500} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…" />
          <label htmlFor="bio">Player bio <span className="optional-label">OPTIONAL</span></label><textarea id="bio" rows={4} maxLength={240} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A short introduction (240 characters max)" />
          {message && <p className="profile-success"><Check size={15} /> {message}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <div className="profile-save-row"><span>Changes are saved to your player record.</span><button className="auth-submit" disabled={pending}>{pending ? <LoaderCircle size={15} className="spin" /> : "Save profile"}</button></div>
        </form>
      </div>
    </div>
  );
}