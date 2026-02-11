import React, { useMemo } from "react";
import "./pages.css";

export default function HabitScore({ screenList = [], sleepList = [], user = {} }) {
  const { score, breakdown, studyHours } = useMemo(() => {
    const latestSleep = sleepList && sleepList.length ? sleepList[sleepList.length - 1] : null;
    const totalScreenHours = (screenList || []).reduce((s, it) => s + (Number(it.timeSpent) || 0), 0);
    const productiveStudy = (screenList || []).reduce((s, it) => s + ((it.category === 'Study') ? (Number(it.timeSpent) || 0) : 0), 0);

    const effectiveRecreational = Math.max(0, totalScreenHours - productiveStudy);

    let s = 0;
    const bd = [];

    if (latestSleep && String(latestSleep.sleepQuality).toLowerCase() === "good") {
      s += 30; bd.push({ label: "Good sleep quality", points: 30 });
    } else {
      bd.push({ label: "Good sleep quality", points: 0 });
    }

    if (effectiveRecreational < 4) {
      s += 30; bd.push({ label: "Low recreational screen time", points: 30 });
    } else {
      bd.push({ label: "Low recreational screen time", points: 0 });
    }

    if (latestSleep && String(latestSleep.nightPhoneUsage).toLowerCase() === "no") {
      s += 20; bd.push({ label: "No phone at night", points: 20 });
    } else {
      bd.push({ label: "No phone at night", points: 0 });
    }

    const phys = Number(user.physicalActivity) || 0;
    if (phys >= 1) {
      s += 20; bd.push({ label: "Physical activity", points: 20 });
    } else {
      bd.push({ label: "Physical activity", points: 0 });
    }

    // small bonus for focused study hours (not to exceed 100 total)
    if (productiveStudy >= 1) {
      const bonus = 10;
      s += bonus; bd.push({ label: "Focused study (productive screen use)", points: bonus });
    } else {
      bd.push({ label: "Focused study (productive screen use)", points: 0 });
    }

    return { score: Math.min(Math.max(s, 0), 100), breakdown: bd, studyHours: productiveStudy };
  }, [screenList, sleepList, user]);

  return (
    <div className="page-hero">
      <div className="profile-watermark">SmartLife</div>

      <div className="card">
        <h2 className="card-title">Habit Score</h2>
        <p className="card-sub">A quick health-score based on your recent data.</p>

        <div style={{ display: 'flex', gap: 20, alignItems: 'center', justifyContent: 'center', margin: '1rem 0', flexDirection: 'column' }}>
          <div style={{ fontSize: 56, fontWeight: 800 }}>{score}</div>
          <div style={{ color: 'var(--muted)' }}>out of 100</div>

          <div style={{ width: '70%', background: 'rgba(0,0,0,0.06)', height: 14, borderRadius: 999, overflow: 'hidden', marginTop: 12 }}>
            <div style={{ width: `${score}%`, height: '100%', background: 'linear-gradient(90deg,#6dd3ff,#7b61ff)', transition: 'width 260ms ease' }} />
          </div>
        </div>

        <ul style={{ listStyle: 'none', padding: 0, margin: '1rem 0 0 0' }}>
          {breakdown.map((b, i) => (
            <li key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px dashed rgba(0,0,0,0.06)' }}>
              <div>{b.label}</div>
              <div style={{ fontWeight: 700 }}>{b.points > 0 ? `+${b.points}` : `+0`}</div>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: '1rem', color: 'var(--muted)' }}>
          <strong>Notes:</strong> Physical activity expects hours per day in the profile (e.g. 1). Screen time is the sum of app entries.
        </div>
      </div>
    </div>
  );
}
