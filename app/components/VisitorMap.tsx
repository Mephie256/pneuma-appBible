'use client';

import { useEffect } from 'react';

export default function VisitorMap() {
  useEffect(() => {
    // Add error handler for third-party script errors
    const handleError = (event: ErrorEvent) => {
      // Suppress generic "Script error" from third-party scripts
      if (event.message === 'Script error.' && !event.filename) {
        event.preventDefault();
        return true;
      }
    };

    window.addEventListener('error', handleError, true);

    return () => {
      window.removeEventListener('error', handleError, true);
    };
  }, []);

  return (
    <div className="visitor-map-container">
      <a 
        href="https://www.mapmyvisitors.com/web/1bw8l" 
        title="Visit tracker"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img 
          src="https://www.mapmyvisitors.com/map.png?d=BbPxaWUVwasx0qi9D8yBpQJbfoZfpzUzofdZp-mHQVo&cl=ffffff" 
          alt="Visitor Map"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      </a>
    </div>
  );
}
