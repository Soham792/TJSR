'use client';

import { useState } from 'react';
import { StatCard } from '@/components/dashboard/stat-card';
import { Zap, Play, Pause, RefreshCw, Server } from 'lucide-react';

export default function ScraperPage() {
  const [isRunning, setIsRunning] = useState(true);
  const [progress, setProgress] = useState(65);

  return (
    <div className="max-w-7xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Scraper Control</h1>
        <p className="text-gray-400">Monitor and control your job scraper status</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          label="Scraper Status" 
          value={isRunning ? 'Running' : 'Paused'}
          icon={<Server size={24} className={isRunning ? 'text-green-400' : 'text-yellow-400'} />}
        />
        <StatCard 
          label="Jobs Scraped Today" 
          value="127"
          change={12}
          icon={<Zap size={24} />}
        />
        <StatCard 
          label="Last Updated" 
          value="2 mins ago"
          icon={<RefreshCw size={24} />}
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Control Panel */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-purple-500/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Scraper Settings</h2>

          <div className="space-y-6">
            {/* Status */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Current Status</h3>
                <span className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full animate-pulse ${isRunning ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                  <span className="text-gray-400">{isRunning ? 'Active' : 'Paused'}</span>
                </span>
              </div>
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-gray-400">The scraper is currently {isRunning ? 'fetching' : 'paused'} job listings from multiple sources.</p>
              </div>
            </div>

            {/* Progress */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Current Progress</h3>
              <div className="bg-slate-800/50 rounded-lg overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-blue-500 h-2" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-gray-400 text-sm mt-2">{progress}% completed</p>
            </div>

            {/* Sources */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Data Sources</h3>
              <div className="space-y-3">
                {['LinkedIn', 'Indeed', 'Glassdoor', 'GitHub Jobs'].map((source, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                    <span className="text-gray-300">{source}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg py-3 text-white font-semibold hover:shadow-lg glow-purple-hover smooth-transition"
              >
                {isRunning ? <Pause size={20} /> : <Play size={20} />}
                <span>{isRunning ? 'Pause Scraper' : 'Start Scraper'}</span>
              </button>
              <button className="flex-1 flex items-center justify-center space-x-2 border border-purple-500/20 rounded-lg py-3 text-white font-semibold hover:bg-purple-500/10 smooth-transition">
                <RefreshCw size={20} />
                <span>Force Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-6">
          <h2 className="text-lg font-bold text-white mb-4">Activity Feed</h2>
          <div className="space-y-3">
            {[
              { action: 'Scrape started', time: '5 mins ago', type: 'success' },
              { action: '127 jobs found from LinkedIn', time: '4 mins ago', type: 'info' },
              { action: '89 jobs found from Indeed', time: '3 mins ago', type: 'info' },
              { action: 'AI processing started', time: '2 mins ago', type: 'info' },
              { action: '45 jobs matched with your profile', time: '1 min ago', type: 'success' },
            ].map((item, index) => (
              <div key={index} className="flex items-start space-x-3 pb-3 border-b border-purple-500/10 last:border-0">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                  item.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-gray-300 text-sm">{item.action}</p>
                  <p className="text-gray-500 text-xs">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
