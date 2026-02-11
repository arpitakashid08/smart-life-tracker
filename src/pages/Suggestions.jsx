import React, { useState, useEffect, useMemo } from "react";
import "./pages.css";


const parseTime = (t) => {
  if (!t) return null;
  const [h, m] = String(t).split(":");
  const hh = Number(h || 0);
  const mm = Number(m || 0);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return hh * 60 + mm;
};

const niceHours = (mins) => `${Math.round(mins / 60 * 10) / 10}h`;

export default function Suggestions({ suggestions = [], screenList = [], sleepList = [], user = {} }) {
  const [likes, setLikes] = useState(() => suggestions.map(() => 0));
  const [reacted, setReacted] = useState(() => suggestions.map(() => null));

  useEffect(() => {
    setLikes(suggestions.map(() => 0));
    setReacted(suggestions.map(() => null));
  }, [suggestions]);

  const emojiFor = (text) => {
    const t = String(text).toLowerCase();
    if (t.includes("sleep") || t.includes("bed")) return "🛌";
    if (t.includes("screen") || t.includes("app") || t.includes("phone")) return "📱";
    if (t.includes("water") || t.includes("drink")) return "💧";
    if (t.includes("study") || t.includes("productive")) return "📚";
    return "💡";
  };

  const toggleLike = (idx) => {
    setReacted(prev => {
      const next = [...prev];
      if (next[idx] === 'like') {
        next[idx] = null;
        setLikes(l => l.map((v,i)=> i===idx? Math.max(0, v-1): v));
      } else {
        next[idx] = 'like';
        setLikes(l => l.map((v,i)=> i===idx? v+1: v));
      }
      return next;
    });
  };

  const toggleDislike = (idx) => {
    setReacted(prev => {
      const next = [...prev];
      next[idx] = next[idx] === 'dislike' ? null : 'dislike';
      return next;
    });
  };

  
  const initialAssistantText = `Hi${user && user.name ? ', ' + user.name : ''} — I can give you a simple recovery plan or reminders based on your data. Tap "Generate plan".`;
  const [messages, setMessages] = useState([
    { from: 'assistant', text: initialAssistantText }
  ]);

  
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].from === 'assistant') {
        const updatedText = `Hi${user && user.name ? ', ' + user.name : ''} — I can give you a simple recovery plan or reminders based on your data. Tap "Generate plan".`;
        return [{ from: 'assistant', text: updatedText }];
      }
      return prev;
    });
  }, [user && user.name]);

  const latestSleep = useMemo(() => (sleepList && sleepList.length ? sleepList[sleepList.length - 1] : null), [sleepList]);

  const computeSleepDurationMins = (entry) => {
    if (!entry) return null;
    const b = parseTime(entry.bedtime);
    const w = parseTime(entry.wakeupTime);
    if (b == null || w == null) return null;
    
    let diff = w - b;
    if (diff <= 0) diff += 24 * 60;
    return diff;
  };

  const generatePlan = () => {
    const mins = computeSleepDurationMins(latestSleep);
    const sleepHours = mins ? (mins / 60) : null;
    const plan = [];

    if (sleepHours == null) {
      plan.push("I don't have your latest sleep times — add a sleep entry (bedtime/wakeup) and I'll suggest a timetable.");
    } else if (sleepHours < 6.5) {
      plan.push(`I see you're sleeping about ${niceHours(mins)}. Let's aim for 7–8h. Here's a simple timetable:`);
      
      const wake = parseTime(latestSleep.wakeupTime) || (7*60);
      const targetBed = (wake - 8*60 + 24*60) % (24*60);
      const targetBedH = Math.floor(targetBed/60).toString().padStart(2,'0');
      const targetBedM = (targetBed%60).toString().padStart(2,'0');
      plan.push(`Try going to bed by ${targetBedH}:${targetBedM} and wake at ${latestSleep.wakeupTime || '07:00'}.`);
      plan.push('Wind-down: stop screens 30–60 min before bed, dim lights, and try breathing for 5 minutes.');
      plan.push('Water reminder: sip water when you wake, and then every 2 hours while awake.');
      plan.push('Move: a short 10–20min walk in the morning helps reset your circadian rhythm.');
    } else {
      plan.push(`Nice — you're averaging ${niceHours(mins)} of sleep. Keep the routine stable.`);
      plan.push('Maintain hydration: have a glass when you wake and before meals.');
      plan.push('Consider short movement breaks (5–10 min) every few hours for energy.');
    }

    const studyHours = (screenList || []).reduce((s,it)=> s + ((it.category==='Study')?(Number(it.timeSpent)||0):0), 0);
    if (studyHours >= 1) plan.push(`Good job on ${studyHours}h study — schedule focused blocks (25–50min) with short breaks.`);

    
    plan.push('Daily checklist: water (every 2h), 10min movement, wind-down 1h before bed, no phone at night.');

    setMessages(prev => [...prev, { from: 'user', text: 'Generate plan' }, { from: 'assistant', text: plan.join('\n\n') }]);
  };

  const handleAsk = (q) => {
    
    let reply = "I can help with sleep, hydration, movement, and study scheduling. Try 'timetable' or 'water reminders' or 'study plan'.";
    const t = String(q).toLowerCase();
    if (t.includes('water')) reply = 'Drink 200-250ml every 2 hours while awake; set a phone alarm or use a short hourly chime.';
    if (t.includes('timetable') || t.includes('schedule') || t.includes('sleep')) {
      const mins = computeSleepDurationMins(latestSleep);
      if (!mins) reply = "I need a recent bedtime/wakeup entry to suggest an exact timetable.";
      else {
        const target = Math.max(7, Math.min(8, Math.round((8 - (mins/60))*10)/10 + (mins/60)));
        reply = `Aim for ${target} hours. Try fixing a consistent wake time and moving bedtime earlier by 15–30 minutes each night until you hit the target.`;
      }
    }

    setMessages(prev => [...prev, { from: 'user', text: q }, { from: 'assistant', text: reply }]);
  };

  return (
    <div className="page-hero">
      <div className="profile-watermark">SmartLife</div>

      <div className="card">
        <h2 className="card-title">Smart Suggestions</h2>
        <p className="card-sub">Tips & vibes : friendly, no cap. Tap the like button if you rate it.</p>

        <div className="suggestions-grid">
          {suggestions.map((s, i) => (
            <div key={i} className="suggestion-card">
              <div className="suggestion-emoji">{emojiFor(s)}</div>
              <div className="suggestion-content">
                <div className="suggestion-text">{s}</div>
                <div className="suggestion-tag">fr: vibe check : this one could help</div>
              </div>

              <div className="suggestion-actions">
                <button className={`like-btn ${reacted[i] === 'like' ? 'active' : ''}`} onClick={() => toggleLike(i)}>Like {likes[i] > 0 ? likes[i] : ''}</button>
                <button className={`dislike-btn ${reacted[i] === 'dislike' ? 'active' : ''}`} onClick={() => toggleDislike(i)}>Nope</button>
              </div>
            </div>
          ))}
        </div>

        <hr style={{margin: '1rem 0'}} />

        <div>
          <h3 style={{marginTop: 0}}>SmartLife Assistant</h3>
                <div style={{display:'flex', gap:12}}>
                  <button onClick={generatePlan} className="btn btn-cta">Generate plan</button>
                  <small style={{alignSelf:'center', color:'#666'}}>Suggests timetable, water reminders, and quick actions based on your recent data.</small>
                </div>

          <div style={{marginTop:12, display:'grid', gap:8}}>
            {messages.map((m,idx) => (
              <div key={idx} style={{textAlign: m.from==='assistant' ? 'left' : 'right'}}>
                <div style={{display:'inline-block', background: m.from==='assistant' ? 'rgba(240,246,255,0.9)' : 'rgba(240,240,240,0.9)', padding:'0.5rem 0.7rem', borderRadius:10, maxWidth: '84%'}}>
                  <div style={{whiteSpace:'pre-wrap'}}>{m.text}</div>
                </div>
              </div>
            ))}
            <AskBox onAsk={handleAsk} />
          </div>
        </div>
      </div>
    </div>
  );
}

function AskBox({ onAsk }) {
  const [val, setVal] = useState('');
  return (
    <div style={{display:'flex', gap:8, marginTop:6}}>
      <input className="ask-input" value={val} onChange={e=>setVal(e.target.value)} placeholder="Ask the assistant (e.g. 'water reminders')" />
      <button className="btn btn-primary" onClick={()=>{ if(val.trim()){ onAsk(val.trim()); setVal(''); } }}>Ask</button>
    </div>
  );
}
