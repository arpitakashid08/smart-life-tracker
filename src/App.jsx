import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./navbar";
import ScreenTime from "./pages/ScreenTime";
import SleepTracker from "./pages/SleepTracker";
import Suggestions from "./pages/Suggestions";
import Profile from "./pages/Profile";
import HabitScore from "./pages/HabitScore";
import "./App.css";

function App() {

  const [user, setUser] = useState({
    name: "",
    age: "",
    height: "",
    weight: "",
    occupation: "",
    physicalActivity: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
  };


  const [screenInput, setScreenInput] = useState({
    appName: "",
    category: "",
    timeSpent: "",
  });

  const [screenList, setScreenList] = useState([]);
  const [screenError, setScreenError] = useState("");

  const handleScreenChange = (e) => {
    const { name, value } = e.target;
    setScreenInput(prev => ({ ...prev, [name]: value }));
  };

  const addScreenTime = () => {
    
    if (!screenInput.appName.trim() || !screenInput.timeSpent) {
      setScreenError("Please provide app name and hours.");
      return;
    }

    const item = { ...screenInput, id: Date.now() };
    setScreenList(prev => [...prev, item]);
    setScreenInput({ appName: "", category: "", timeSpent: "" });
    setScreenError("");
  };

  const removeScreen = (id) => {
    setScreenList(prev => prev.filter(s => s.id !== id));
  };

  
  const [sleepTracker, setSleepTracker] = useState({
    bedtime: "",
    wakeupTime: "",
    sleepQuality: "",
    nightPhoneUsage: "",
  });

  const [sleepList, setSleepList] = useState([]);
  const [sleepError, setSleepError] = useState("");

  const handleSleepChange = (e) => {
    const { name, value } = e.target;
    setSleepTracker(prev => ({ ...prev, [name]: value }));
  };

  const addSleepData = () => {
    // basic validation
    if (!sleepTracker.bedtime || !sleepTracker.wakeupTime) {
      setSleepError("Please set bedtime and wakeup time.");
      return;
    }

    const item = { ...sleepTracker, id: Date.now() };
    setSleepList(prev => [...prev, item]);
    setSleepTracker({
      bedtime: "",
      wakeupTime: "",
      sleepQuality: "",
      nightPhoneUsage: "",
    });
    setSleepError("");
  };

  const removeSleep = (id) => {
    setSleepList(prev => prev.filter(s => s.id !== id));
  };


  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const newSuggestions = [];
   
    const totalScreen = screenList.reduce((acc, it) => acc + (Number(it.timeSpent) || 0), 0);
    const studyHours = screenList.reduce((acc, it) => acc + ((it.category === 'Study') ? (Number(it.timeSpent) || 0) : 0), 0);

    if (totalScreen - studyHours > 4) {
      newSuggestions.push("Reduce recreational screen time — long sessions can hurt sleep and focus.");
    }

 
    if (studyHours >= 1) {
      newSuggestions.push(`Nice work — you logged ${studyHours}h of focused study. Keep that streak!`);
    }

   
    const poorCount = sleepList.filter(s => s.sleepQuality === "Poor").length;
    const anyNightPhone = sleepList.some(s => s.nightPhoneUsage === "Yes");

    if (poorCount >= 2) {
      newSuggestions.push("Your sleep quality has been poor recently — consider a wind-down routine.");
    }

    if (anyNightPhone) {
      newSuggestions.push("Try 'Do Not Disturb' or a night routine to avoid phone use before bed.");
    }

  
    const phys = Number(user.physicalActivity) || 0;
    if (phys < 1) {
      newSuggestions.push("Short daily walks (15–20 min) can boost sleep and mood — try adding one today.");
    } else {
      newSuggestions.push("Nice: you have daily physical activity — that's excellent for sleep and energy.");
    }

   
    if (sleepList.length >= 3) {
      const bedtimes = sleepList.map(s => s.bedtime).filter(Boolean);
      const uniqueBedtimes = new Set(bedtimes);
      if (uniqueBedtimes.size > 2) {
        newSuggestions.push("Aim for a more consistent bedtime — a steady schedule helps sleep quality.");
      }
    }

    if (newSuggestions.length === 0) {
      newSuggestions.push("Great habits! Keep it up 👏");
    }

    setSuggestions(newSuggestions);
  }, [screenList, sleepList]);


  return (
    <div>
      <Navbar user={user} />

      <div className="App">
        <Routes>
          <Route path="/" element={<Profile user={user} handleChange={handleChange} />} />

          <Route
            path="/screens"
            element={
              <ScreenTime
                screenInput={screenInput}
                screenList={screenList}
                handleScreenChange={handleScreenChange}
                addScreenTime={addScreenTime}
                removeScreen={removeScreen}
                error={screenError}
              />
            }
          />

          <Route
            path="/sleep"
            element={
              <SleepTracker
                sleepTracker={sleepTracker}
                sleepList={sleepList}
                handleSleepChange={handleSleepChange}
                addSleepData={addSleepData}
                removeSleep={removeSleep}
                error={sleepError}
              />
            }
          />

          <Route path="/suggestions" element={<Suggestions suggestions={suggestions} screenList={screenList} sleepList={sleepList} user={user} />} />
            <Route path="/habit" element={<HabitScore screenList={screenList} sleepList={sleepList} user={user} />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
