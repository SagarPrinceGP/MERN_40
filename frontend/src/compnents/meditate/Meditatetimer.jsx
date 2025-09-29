import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from '../navbar/Navbar';

// --- External Mock/Placeholder Components ---
// In a real project, these would be imported from your UI library.
const Bell = () => <span style={{ marginRight: '8px' }}>🔔</span>;
const Play = () => <span style={{ marginRight: '8px' }}>▶️</span>;
const Pause = () => <span style={{ marginRight: '8px' }}>⏸️</span>;

// Custom X component with an onClick prop for handling the redirect
const X = ({ onClick }) => (
  <span 
    onClick={onClick} 
    style={{ cursor: 'pointer', position: 'absolute', top: '20px', right: '20px', zIndex: 1, color: '#fff', fontSize: '1.2em' }}
  >
    ✖️
  </span>
);

/**
 * Formats a total number of seconds into MM:SS.
 */
const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(minutes)}:${pad(remainingSeconds)}`;
};

/**
 * Enhanced countdown component for meditation, with integrated centering and redirect logic.
 */
function MeditationTimer() {
  const [durationMinutes, setDurationMinutes] = useState(5); 
  const [timeLeft, setTimeLeft] = useState(5 * 60); 
  const [isRunning, setIsRunning] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  
  const intervalRef = useRef(null);

  // --- Core Timer Logic: COUNTDOWN ---
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prevTime => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      clearInterval(intervalRef.current);
      setIsRunning(false);
      setIsCompleted(true);
      if (isSoundEnabled) {
        console.log("Timer complete! Playing sound...");
      }
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft, isSoundEnabled]);

  // --- Handlers ---
  
  const handleStartPause = useCallback(() => {
    if (isCompleted) {
      handleDurationChange(durationMinutes);
      setIsCompleted(false);
      setIsRunning(true);
    } else if (timeLeft > 0) {
      setIsRunning(prev => !prev);
    }
  }, [timeLeft, isCompleted, durationMinutes]);

  const handleDurationChange = useCallback((mins) => {
    if (isRunning) return;
    
    setDurationMinutes(mins);
    setTimeLeft(mins * 60);
    setIsCompleted(false);
  }, [isRunning]);

  const toggleSound = useCallback(() => {
    setIsSoundEnabled(prev => !prev);
  }, []);

  // Handler for the redirect on close
  const handleClose = () => {
    // NOTE: Replace 'your_username_here' with the actual username variable
    const username = 'your_username_here'; 
    const redirectUrl = `http://localhost:8000/api/moods/${username}`;
    window.location.href = redirectUrl;
  };

  // --- Render ---
  const durationOptions = [5, 10, 15, 20, 30];
  const timerButtonText = isRunning ? 'Pause' : (isCompleted ? 'Start Over' : (timeLeft > 0 && timeLeft !== durationMinutes * 60) ? 'Resume' : 'Start');
  
  const getDurationButtonStyle = (mins) => ({
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: isRunning ? 'not-allowed' : 'pointer',
    backgroundColor: durationMinutes === mins && !isRunning ? '#fff' : '#1a1a1a',
    color: durationMinutes === mins && !isRunning ? '#1a1a1a' : '#aaa',
    border: '1px solid #444',
    pointerEvents: isRunning ? 'none' : 'auto',
  });

  return (
    // This is the component's inner container.
    
    <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: '350px',
        width: '90%', // Make it responsive
        padding: '30px',
        backgroundColor: '#1a1a1a',
        color: '#fff',
        borderRadius: '10px',
        boxShadow: '0 0 20px rgba(0, 0, 0, 0.5)',
        position: 'relative' // Needed for positioning the X button
    }}>
      
      {/* The redirecting X button */}
      <X onClick={handleClose} />
      
      {/* Header (Matching the image) */}
      <h2 style={{ fontSize: '1.2em', fontWeight: 'bold', marginBottom: '20px' }}>Meditation Timer</h2>
      

      {/* Timer Circle Display */}
      <div style={{
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          border: '4px solid #444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '30px',
          fontSize: '2.5em',
          fontWeight: '300',
          fontFamily: 'monospace',
          color: '#fff'
      }}>
        {formatTime(timeLeft)}
      </div>

      {/* Sound Toggle Feature */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '40px' }}>
        <Bell />
        <span style={{ marginRight: '15px' }}>Sound</span>
        {/* Simple Switch Placeholder */}
        <button 
            onClick={toggleSound}
            style={{ 
                width: '40px', 
                height: '20px', 
                borderRadius: '10px', 
                backgroundColor: isSoundEnabled ? '#fff' : '#444', 
                border: 'none', 
                position: 'relative',
                cursor: 'pointer'
            }}>
            <div style={{ 
                width: '16px', 
                height: '16px', 
                borderRadius: '50%', 
                backgroundColor: '#1a1a1a', 
                position: 'absolute', 
                left: isSoundEnabled ? '22px' : '2px', 
                top: '2px', 
                transition: 'left 0.2s'
            }} />
        </button>
      </div>

      {/* Duration Buttons Feature */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '40px' }}>
        {durationOptions.map(mins => (
          <button
            key={mins}
            onClick={() => handleDurationChange(mins)}
            style={getDurationButtonStyle(mins)}
            disabled={isRunning}
          >
            {mins}
          </button>
        ))}
      </div>
      
      {/* Start/Pause Button */}
      <button 
        onClick={handleStartPause} 
        style={{
            padding: '12px 30px', 
            fontSize: '1.1em', 
            fontWeight: 'bold',
            borderRadius: '50px',
            backgroundColor: '#fff',
            color: '#1a1a1a',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '120px',
            cursor: 'pointer'
        }}
      >
        {isRunning ? <><Pause />Pause</> : <><Play />{timerButtonText}</>}
      </button>
      
      {/* Footer Text */}
      <p style={{ marginTop: '25px', fontSize: '0.9em', color: '#888', textAlign: 'center' }}>
        Find a comfortable position, close your eyes, and focus on your breath.
      </p>

    </div>
  );
}


// --- Main App Component (Renders the timer and sets page background) ---
export default function App() {
  return (
    // This container sets the white background and centers the timer
    <div className="container mx-auto p-12 mt-20 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 rounded-lg shadow-lg border border-gray-400" style={{ maxWidth: '840px', marginTop: '100px' }}>
      <Navbar/>
      <MeditationTimer />
    </div>
  );
}