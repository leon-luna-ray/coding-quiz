import React from 'react';
import { Navigate, Routes, Route } from 'react-router';
import Start from '@/views/Start';
import Game from '@/views/Game';
import Footer from '@/components/Footer';
import '@/assets/styles/main.css';

const App = () => {
  return (
    <div className="flex flex-col justify-between min-h-screen">
      <div className="relative">
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/daily" element={<Game />} />
          <Route path="/quiz/:slug" element={<Game />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
};

export default App;
