import ImprovedPortfolioComparison from './ImprovedPortfolioComparison'
import { useState, useEffect } from 'react'

function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 transition"
        >
          {darkMode ? '🌞' : '🌙'}
        </button>
      </div>
      <ImprovedPortfolioComparison darkMode={darkMode} />
    </div>
  )
}

export default App
