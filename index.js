import React, { useState, useEffect } from 'react';
import { Thermometer, Lightbulb, Wind, Snowflake, User, UserMinus, Battery, Sun, DollarSign } from 'lucide-react';

const SmartHomeDashboard = () => {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([[], [], []]); // Temp history for 3 rooms
  const API_URL = "https://dk22000-home-ai-os.hf.space/state"; // CHANGE THIS

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}/state`);
        const result = await response.json();
        setData(result);

        // Update History for Graphs
        setHistory(prev => prev.map((h, i) => [...h, result.rooms[i].temp].slice(-20)));
      } catch (e) {
        console.error("Connection error:", e);
      }
    };

    const interval = setInterval(fetchData, 2000); // Syncs with your step_ai()
    return () => clearInterval(interval);
  }, []);

  if (!data) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-mono">CONNECTING TO DQN SERVER...</div>;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 p-4 md:p-8 font-sans">
      {/* Top Bar: Global Stats */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Battery className="text-green-400"/>} label="Battery" value={`${data.battery}%`} />
        <StatCard icon={<Sun className="text-yellow-400"/>} label="Solar" value={`${data.solar}W`} />
        <StatCard icon={<DollarSign className="text-emerald-400"/>} label="Grid Price" value={`$${data.price}`} />
        <StatCard icon={<div className="h-2 w-2 rounded-full bg-blue-500 animate-ping"/>} label="AI Mode" value={data.aimode} />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {data.rooms.map((room, i) => (
          <div key={i} className={`rounded-3xl p-[1px] ${room.motion ? 'bg-gradient-to-b from-blue-500 to-transparent' : 'bg-slate-800'}`}>
            <div className="bg-[#0f172a] rounded-[23px] p-6 h-full">
              
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">Room {i + 1}</h2>
                {room.motion ? <User className="text-blue-400 animate-pulse" /> : <UserMinus className="text-slate-600" />}
              </div>

              {/* Temperature Display */}
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl font-mono font-bold text-white">{room.temp}°</span>
                <span className="text-slate-500 text-xs uppercase font-bold">Celsius</span>
              </div>

              {/* Sparkline Graph */}
              <div className="h-16 w-full bg-black/20 rounded-lg mb-6 flex items-end overflow-hidden border border-slate-800">
                <svg viewBox="0 0 100 40" className="w-full h-full preserve-3d">
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    points={history[i].map((t, idx) => `${idx * (100/19)},${40 - (t - 16) * 2}`).join(' ')}
                  />
                </svg>
              </div>

              {/* Appliance Grid */}
              <div className="space-y-3">
                <Device icon={<Lightbulb size={18}/>} label="Light" active={room.light} status={room.light ? "ON" : "OFF"} />
                <Device icon={<Wind size={18} className={room.fan > 0 ? "animate-spin" : ""}/>} label="Fan Speed" active={room.fan > 0} status={`Lvl ${room.fan}`} />
                <Device icon={<Snowflake size={18} className={room.ac ? "animate-pulse" : ""}/>} label="A/C Unit" active={room.ac} status={room.ac ? "COOLING" : "IDLE"} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4">
    <div className="p-2 bg-slate-800 rounded-lg">{icon}</div>
    <div>
      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">{label}</p>
      <p className="text-lg font-mono font-bold text-white">{value}</p>
    </div>
  </div>
);

const Device = ({ icon, label, active, status }) => (
  <div className={`flex items-center justify-between p-3 rounded-xl border transition-all ${active ? 'bg-blue-500/10 border-blue-500/40 text-blue-100' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-sm font-bold">{label}</span>
    </div>
    <span className={`text-[10px] font-black ${active ? 'text-blue-400' : 'text-slate-700'}`}>{status}</span>
  </div>
);

export default SmartHomeDashboard;