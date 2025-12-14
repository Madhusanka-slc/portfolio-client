// ============================================================================
// FILE 1: src/components/Header.jsx
// ============================================================================
import React from 'react';
import NavLink from './NavLink';
import VoiceButton from './VoiceButton';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';

const Header = ({ setCurrentPage, currentPage }) => {
  const { isListening, isConnecting, startListening, stopListening } = 
    useVoiceAssistant({ setCurrentPage, currentPage });

  return (
    <header className="w-full px-4 sm:px-6 lg:px-8 py-4 bg-[#1d1e20]">
      <div className="flex flex-col md:flex-row md:justify-around items-center space-y-2 md:space-y-0">
        <div
          className="flex items-center space-x-3 cursor-pointer"
          onClick={() => setCurrentPage('home')}
        >
          <h1 className="text-lg sm:text-xl font-bold text-gray-500">
            Portfolio
          </h1>
          <VoiceButton
            isListening={isListening}
            isConnecting={isConnecting}
            startListening={startListening}
            stopListening={stopListening}
            waveformStyle="smooth"
          />
        </div>
        <nav className="flex justify-center md:justify-start space-x-6 text-base font-medium w-full md:w-auto">
          <NavLink
            onClick={() => setCurrentPage('home')}
            isActive={currentPage === 'home'}
          >
            Home
          </NavLink>
          <NavLink
            onClick={() => setCurrentPage('blog')}
            isActive={currentPage === 'blog'}
          >
            Blog
          </NavLink>
          <NavLink
            onClick={() => setCurrentPage('projects')}
            isActive={currentPage === 'projects'}
          >
            Projects
          </NavLink>
          <NavLink
            onClick={() => setCurrentPage('experience')}
            isActive={currentPage === 'experience'}
          >
            Experience
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;