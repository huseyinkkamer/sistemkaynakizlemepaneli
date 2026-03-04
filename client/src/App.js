import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Dashboard from './components/Dashboard';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [systemData, setSystemData] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Sunucuya bağlandı');
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Bağlantı kesildi');
      setConnected(false);
    });

    socket.on('systemData', (data) => {
      setSystemData(data);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('systemData');
    };
  }, []);

  return (
    <div className="App min-h-screen bg-dark-bg">
      {!connected ? (
        <div className="flex items-center justify-center h-screen">
          <div className="glass rounded-lg p-8 text-center">
            <div className="animate-pulse-slow mb-4 text-4xl">⚡</div>
            <h2 className="text-xl font-semibold">Sunucuya Bağlanıyor...</h2>
            <p className="text-gray-400 mt-2">Lütfen bekleyin</p>
          </div>
        </div>
      ) : systemData ? (
        <Dashboard data={systemData} socket={socket} />
      ) : (
        <div className="flex items-center justify-center h-screen">
          <div className="glass rounded-lg p-8 text-center">
            <div className="animate-pulse-slow mb-4 text-4xl">📊</div>
            <h2 className="text-xl font-semibold">Sistem Verileri Yükleniyor...</h2>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
