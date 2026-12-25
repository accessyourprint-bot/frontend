import { useState, useEffect } from "react";
import OnboardingScreen from "./Login";
// @ts-ignore – compiled bundle from zip
import MainApp from "./mainapp.js";

// Extend Window so we avoid `any` casts
declare global {
  interface Window {
    __printlabSignOut?: () => void;
  }
}

interface UserData {
  countryDial: string;
  phoneNumber: string;
  name: string;
  email: string;
  dob: string;
  age: string;
  role: string;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // mainapp.js calls this global when the user taps Sign Out
    window.__printlabSignOut = () => setIsLoggedIn(false);
    return () => { delete window.__printlabSignOut; };
  }, []);

  if (!isLoggedIn) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111",
        padding: 0,
      }}>
        <div style={{
          width: 430,
          maxWidth: "100%",
          height: 860,
          maxHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          borderRadius: 32,
          boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          background: "#fff",
          position: "relative",
        }}>
          <OnboardingScreen onLogin={(_: UserData) => setIsLoggedIn(true)} />
        </div>
      </div>
    );
  }

  // Renders the full app from the zip (App2 — phone frame + all screens)
  return <MainApp />;
}
