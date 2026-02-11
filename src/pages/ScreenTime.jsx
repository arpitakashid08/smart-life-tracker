import React from "react";
import "./pages.css";

export default function ScreenTime({ screenInput, screenList, handleScreenChange, addScreenTime, removeScreen, error }) {
  return (
    <div className="page-hero">
      <div className="profile-watermark">SmartLife</div>

      <div className="card screen-card">
        <h2 className="card-title">Screen Time</h2>
        <p className="card-sub">Track which apps are eating your hours ⏱️</p>

        <div className="form-row">
          <label>App name</label>
          <input name="appName" placeholder="App Name" value={screenInput.appName} onChange={handleScreenChange} />
        </div>

        <div className="form-row two-col">
          <div>
            <label>Category</label>
            <select name="category" value={screenInput.category} onChange={handleScreenChange}>
              <option value="">Select</option>
              <option value="Social">Social</option>
              <option value="Study">Study</option>
              <option value="Work">Work</option>
              <option value="Entertainment">Entertainment</option>
            </select>
          </div>
          <div>
            <label>Hours</label>
            <input type="number" name="timeSpent" placeholder="Hours" value={screenInput.timeSpent} onChange={handleScreenChange} />
          </div>
        </div>

        <button onClick={addScreenTime}>Add</button>
        {error && <div className="error">{error}</div>}

        <ul className="screen-list">
          {screenList.map((s) => (
            <li key={s.id}>
              <div>{s.appName} — {s.category} — {s.timeSpent}h</div>
              <div>
                <button className="remove-btn" onClick={() => removeScreen(s.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
