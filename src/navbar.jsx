import "./navbar.compact.css";
import React, { useRef, useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

function Navbar({ user }) {
  const navItems = [
    { to: "/", label: "Profile", end: true },
    { to: "/screens", label: "Screen Time" },
    { to: "/sleep", label: "Sleep" },
    { to: "/habit", label: "Habit Score" },
    { to: "/suggestions", label: "Suggestions" },
  ];

  const linkRefs = useRef([]);
  const containerRef = useRef(null);
  const indicatorRef = useRef(null);
  const location = useLocation();
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const findActiveIndex = () => {
    const path = location.pathname || "/";
    
    let idx = navItems.findIndex((it) => it.to === path);
    if (idx === -1) {
      idx = navItems.findIndex((it) => path.startsWith(it.to) && it.to !== "/");
    }
    return idx;
  };

  const updateIndicator = (el) => {
    if (!el || !containerRef.current || !indicatorRef.current) {
      setIndicatorStyle((s) => ({ ...s, opacity: 0 }));
      return;
    }
    const containerRect = containerRef.current.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const left = rect.left - containerRect.left;
    const width = rect.width;
    setIndicatorStyle({ left, width, opacity: 1 });
  };

  useEffect(() => {
   
    const activeIndex = findActiveIndex();
    const activeEl = linkRefs.current[activeIndex];
  
    requestAnimationFrame(() => updateIndicator(activeEl));

    const onResize = () => {
      const activeEl2 = linkRefs.current[findActiveIndex()];
      updateIndicator(activeEl2);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    
  }, [location.pathname]);

  
  useEffect(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark') document.documentElement.classList.add('dark-theme');
      else document.documentElement.classList.remove('dark-theme');
    } catch (e) {}
  }, []);

  return (
    <nav className="navbar navbar-dark bg-dark" aria-label="Main navigation">
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <h2 className="logo">SmartLife{user && user.name ? ` — ${user.name}` : ""}</h2>
        <div className="nav-sub">
          <div className="logo-badge" aria-hidden="true">
            <svg className="app-logo" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SmartLife logo">
              <defs>
                <linearGradient id="g1" x1="0" x2="1">
                  <stop offset="0%" stopColor="#6dd3ff" />
                  <stop offset="100%" stopColor="#7b61ff" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="12" fill="url(#g1)" />
              <path d="M36 18c-6 0-10 4-12 8-1 2 0 4 2 4h2c2 0 3-1 4-3 1-1 2-2 4-2 3 0 6 3 6 6v8c0 3-3 6-6 6h-8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="20" cy="20" r="2" fill="#fff" />
            </svg>
          </div>
          <span className="tagline">your health companion</span>
          <div className="quick-actions">
            <NavLink to="/screens" className="quick">+ Screen</NavLink>
            <NavLink to="/sleep" className="quick">+ Sleep</NavLink>
            <NavLink to="/suggestions" className="quick">Tips</NavLink>
          </div>
        </div>
      </div>

      <div className="nav-wrap">
        <ul className="nav-links" ref={containerRef}>
          {navItems.map((item, i) => (
            <li
              key={item.to}
              ref={(el) => (linkRefs.current[i] = el)}
              onMouseEnter={() => updateIndicator(linkRefs.current[i])}
              onMouseLeave={() => {
                const active = linkRefs.current[findActiveIndex()];
                updateIndicator(active);
              }}
            >
              <NavLink to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>{item.label}</NavLink>
            </li>
          ))}
          <div
            ref={indicatorRef}
            className="nav-indicator"
            style={{
              left: indicatorStyle.left,
              width: indicatorStyle.width,
              opacity: indicatorStyle.opacity,
            }}
            aria-hidden
          />
        </ul>
        <div className="theme-toggle">
          <button onClick={() => {
            const root = document.documentElement;
            const isDark = root.classList.toggle('dark-theme');
            try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch(e){}
          }} aria-label="Toggle theme">🌓</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;