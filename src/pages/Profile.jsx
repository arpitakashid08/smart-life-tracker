import React from "react";
import "./pages.css";

export default function Profile({ user, handleChange }) {
  return (
    <div className="profile-hero">
      <div className="profile-watermark">SmartLife</div>

      <div className="profile-card card">
        <h2 className="card-title">Your Profile</h2>

        <div className="form-row">
          <label>Name</label>
          <input name="name" placeholder="Name" value={user.name} onChange={handleChange} />
        </div>

        <div className="form-row">
          <label>Age</label>
          <input name="age" placeholder="Age" value={user.age} onChange={handleChange} />
        </div>

        <div className="form-row two-col">
          <div>
            <label>Height</label>
            <input name="height" placeholder="Height" value={user.height} onChange={handleChange} />
          </div>
          <div>
            <label>Weight</label>
            <input name="weight" placeholder="Weight" value={user.weight} onChange={handleChange} />
          </div>
        </div>

        <div className="form-row">
          <label>Occupation</label>
          <input name="occupation" placeholder="Occupation" value={user.occupation} onChange={handleChange} />
        </div>

        <div className="form-row">
          <label>Physical activity (hours/day)</label>
          <input name="physicalActivity" type="number" min="0" step="0.1" placeholder="e.g. 1" value={user.physicalActivity} onChange={handleChange} />
        </div>
      </div>
    </div>
  );
}
