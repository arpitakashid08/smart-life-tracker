import React from "react";
import "./pages.css";

export default function SleepTracker({ sleepTracker, sleepList, handleSleepChange, addSleepData, removeSleep, error }) {
  return (
    <div className="page-hero">
      <div className="profile-watermark">SmartLife</div>

      <div className="card sleep-card">
        <h2 className="card-title">Sleep Tracker</h2>
        <p className="card-sub">Log your nights — small tweaks = big energy gains 💤</p>

        <div className="form-row two-col">
          <div>
            <label>Bedtime</label>
            <input type="time" name="bedtime" value={sleepTracker.bedtime} onChange={handleSleepChange} />
          </div>
          <div>
            <label>Wakeup</label>
            <input type="time" name="wakeupTime" value={sleepTracker.wakeupTime} onChange={handleSleepChange} />
          </div>
        </div>

        <div className="form-row two-col">
          <div>
            <label>Quality</label>
            <select name="sleepQuality" value={sleepTracker.sleepQuality} onChange={handleSleepChange}>
              <option value="">Quality</option>
              <option value="Good">Good</option>
              <option value="Average">Average</option>
              <option value="Poor">Poor</option>
            </select>
          </div>
          <div>
            <label>Phone at night?</label>
            <select name="nightPhoneUsage" value={sleepTracker.nightPhoneUsage} onChange={handleSleepChange}>
              <option value="">Phone at night?</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        <button onClick={addSleepData}>Add</button>
        {error && <div className="error">{error}</div>}

        <ul className="sleep-list">
          {sleepList.map((s) => (
            <li key={s.id}>
              <div>{s.bedtime} → {s.wakeupTime} — {s.sleepQuality} — Phone: {s.nightPhoneUsage}</div>
              <div>
                <button className="remove-btn" onClick={() => removeSleep(s.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
