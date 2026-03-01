'use client';

import { useEffect, useState } from 'react';
import { X, Bell, BellOff } from 'lucide-react';

interface Verse {
  id: number;
  book_id: number;
  chapter: number;
  verse: number;
  text_english: string;
  text_luganda: string;
  name_english: string;
  name_luganda: string;
}

export default function VerseOfTheDayModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [verse, setVerse] = useState<Verse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    checkAndShowVerse();
    checkNotificationPermission();
  }, []);

  const checkNotificationPermission = () => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  };

  const checkAndShowVerse = async () => {
    // Check if we've already shown today's verse
    const lastShown = localStorage.getItem('verseOfTheDayShown');
    const today = new Date().toDateString();
    
    if (lastShown === today) {
      setLoading(false);
      return;
    }

    // Fetch today's verse
    try {
      const response = await fetch('/api/verse-of-the-day');
      if (response.ok) {
        const data = await response.json();
        setVerse(data);
        setIsOpen(true);
        localStorage.setItem('verseOfTheDayShown', today);
      }
    } catch (error) {
      console.error('Error fetching verse of the day:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support notifications');
      return;
    }

    try {
      const permission = await Notification.permission === 'granted' 
        ? 'granted' 
        : await Notification.requestPermission();
      
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        localStorage.setItem('notificationsEnabled', 'true');
        
        // Send a test notification
        new Notification('Pray Read Bible', {
          body: 'Daily verse notifications enabled! You\'ll receive a verse every day.',
          icon: '/logo.png',
        });
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
    }
  };

  const disableNotifications = () => {
    setNotificationsEnabled(false);
    localStorage.setItem('notificationsEnabled', 'false');
  };

  if (loading || !isOpen || !verse) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-orange-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full p-8 relative border-4 border-orange-500">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">
            Verse of the Day
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 shadow-lg">
          <p className="text-xl leading-relaxed text-gray-800 dark:text-gray-200 mb-4 italic">
            "{verse.text_english}"
          </p>
          <p className="text-lg text-orange-600 dark:text-orange-400 font-semibold text-right">
            — {verse.name_english} {verse.chapter}:{verse.verse}
          </p>
        </div>

        <div className="bg-orange-100 dark:bg-gray-700 rounded-xl p-6 mb-6">
          <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 mb-4">
            {verse.text_luganda}
          </p>
          <p className="text-md text-orange-700 dark:text-orange-300 font-semibold text-right">
            — {verse.name_luganda} {verse.chapter}:{verse.verse}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {!notificationsEnabled ? (
            <button
              onClick={requestNotificationPermission}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 px-6 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Bell size={20} />
              Enable Daily Verse Notifications
            </button>
          ) : (
            <button
              onClick={disableNotifications}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 px-6 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <BellOff size={20} />
              Notifications Enabled
            </button>
          )}
          
          <button
            onClick={() => setIsOpen(false)}
            className="w-full bg-white dark:bg-gray-800 border-2 border-orange-600 text-orange-600 dark:text-orange-400 py-3 px-6 rounded-lg font-semibold hover:bg-orange-50 dark:hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
