'use client';

import { StatCard } from '@/components/dashboard/stat-card';
import { JobCard } from '@/components/dashboard/job-card';
import { mockStats, mockLatestJobs } from '@/lib/mock-data';
import { TrendingUp, Users, Zap, CheckCircle } from 'lucide-react';

export default function DashboardHome() {
  return (
    <div className="max-w-7xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Welcome Back!</h1>
        <p className="text-gray-400">Here&apos;s what&apos;s happening with your job search today</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          label={mockStats[0].label} 
          value={mockStats[0].value}
          change={mockStats[0].change}
          icon={<Zap size={24} />}
        />
        <StatCard 
          label={mockStats[1].label} 
          value={mockStats[1].value}
          change={mockStats[1].change}
          icon={<TrendingUp size={24} />}
        />
        <StatCard 
          label={mockStats[2].label} 
          value={mockStats[2].value}
          change={mockStats[2].change}
          icon={<Users size={24} />}
        />
        <StatCard 
          label={mockStats[3].label} 
          value={mockStats[3].value}
          change={mockStats[3].change}
          icon={<CheckCircle size={24} />}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Latest Activity */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-purple-500/20 rounded-lg p-6">
          <h2 className="text-xl font-bold text-white mb-4">Latest Activity</h2>
          <div className="space-y-4">
            {[
              { action: 'Applied to Senior Frontend Developer', company: 'TechCorp', time: '2 hours ago' },
              { action: 'Matched with 15 new job listings', company: 'AI Matching', time: '4 hours ago' },
              { action: 'Resume analyzed successfully', company: 'System', time: '1 day ago' },
              { action: 'Interview scheduled with CloudAI', company: 'CloudAI', time: '2 days ago' },
            ].map((activity, index) => (
              <div key={index} className="flex items-start space-x-4 pb-4 border-b border-purple-500/10 last:border-0 last:pb-0">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <p className="text-white font-medium">{activity.action}</p>
                  <p className="text-gray-400 text-sm">{activity.company} • {activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tips & Tricks */}
        <div className="bg-gradient-to-br from-purple-600/20 to-blue-500/20 border border-purple-500/30 rounded-lg p-6">
          <h3 className="text-lg font-bold text-white mb-4">Tips & Tricks</h3>
          <ul className="space-y-3 text-sm text-gray-300">
            <li className="flex items-start space-x-2">
              <span className="text-purple-400 font-bold">→</span>
              <span>Complete your profile to get better matches</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-purple-400 font-bold">→</span>
              <span>Check our Telegram bot for daily job digests</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-purple-400 font-bold">→</span>
              <span>Use filters to narrow down job listings</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-purple-400 font-bold">→</span>
              <span>Update your resume for better recommendations</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Latest Job Matches */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Latest Job Matches</h2>
          <a href="/dashboard/jobs" className="text-purple-400 hover:text-purple-300 font-semibold smooth-transition">
            View All →
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockLatestJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </div>
    </div>
  );
}
