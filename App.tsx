
import React, { useState, useCallback, useEffect } from 'react';
import { AppState, UserInfo } from './types';
import Hero from './components/Hero';
import EBookView from './components/EBookView';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<AppState>(AppState.HERO);
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const handleSubmission = useCallback((data: UserInfo) => {
    setUser(data);
    setCurrentStep(AppState.EBOOK);
  }, []);

  const handleReset = useCallback(() => {
    setUser(null);
    setCurrentStep(AppState.HERO);
  }, []);

  return (
    <div className="min-h-screen bg-white transition-opacity duration-500 selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      <main className="overflow-x-hidden flex-grow">
        <div className="animate-fade-in-up">
          {currentStep === AppState.HERO && (
            <Hero onComplete={() => {}} onDirectSubmit={handleSubmission} />
          )}

          {currentStep === AppState.EBOOK && user && (
            <EBookView user={user} onReset={handleReset} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
