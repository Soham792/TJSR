'use client';

import { useState } from 'react';
import { JobCard } from '@/components/dashboard/job-card';
import { FilterPanel } from '@/components/dashboard/filter-panel';
import { mockJobs } from '@/lib/mock-data';
import { Search, SortDesc } from 'lucide-react';

export default function JobsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('match');

  const filteredJobs = mockJobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'match') return b.matchScore - a.matchScore;
    if (sortBy === 'latest') return 0; // Mock data is already sorted
    if (sortBy === 'salary') return b.salary ? 1 : -1;
    return 0;
  });

  return (
    <div className="max-w-7xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Job Listings</h1>
        <p className="text-gray-400">Discover and apply to jobs matched with your profile</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Filter Panel */}
        <div className="lg:col-span-1">
          <FilterPanel />
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Search and Sort */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-purple-500/20 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 smooth-transition"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-purple-500/20 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-purple-500/50 smooth-transition flex items-center space-x-2"
            >
              <option value="match">Best Match</option>
              <option value="latest">Latest</option>
              <option value="salary">Highest Salary</option>
            </select>
          </div>

          {/* Job Count */}
          <p className="text-gray-400 mb-6">
            Showing <span className="text-white font-semibold">{sortedJobs.length}</span> jobs
          </p>

          {/* Jobs Grid */}
          {sortedJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {sortedJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-12 text-center">
              <p className="text-gray-400">No jobs found matching your criteria.</p>
              <button className="mt-4 px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg text-white font-semibold hover:shadow-lg glow-purple-hover smooth-transition">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
