'use client';

import { mockLogs } from '@/lib/mock-data';
import { Search, Download, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function DebugPage() {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = mockLogs.filter(log => {
    const matchesFilter = filter === 'all' || log.type === filter;
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Debug Logs</h1>
        <p className="text-gray-400">View system logs and troubleshoot issues</p>
      </div>

      {/* Controls */}
      <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 border border-purple-500/20 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 smooth-transition"
            />
          </div>

          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-800 border border-purple-500/20 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-purple-500/50 smooth-transition"
          >
            <option value="all">All Logs</option>
            <option value="success">Success</option>
            <option value="error">Error</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
          </select>

          {/* Actions */}
          <button className="flex items-center justify-center space-x-2 px-4 py-3 bg-slate-800 border border-purple-500/20 rounded-lg text-white hover:bg-slate-700 smooth-transition">
            <Download size={20} />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button className="flex items-center justify-center space-x-2 px-4 py-3 bg-slate-800 border border-purple-500/20 rounded-lg text-white hover:bg-slate-700 smooth-transition">
            <Trash2 size={20} />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-purple-500/10">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Timestamp</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Type</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Source</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Message</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, index) => (
                <tr key={index} className="border-b border-purple-500/10 hover:bg-slate-800/50 smooth-transition">
                  <td className="px-6 py-4 text-sm text-gray-400 font-mono">{log.timestamp}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${
                      log.type === 'success' ? 'bg-green-500/20 text-green-300' :
                      log.type === 'error' ? 'bg-red-500/20 text-red-300' :
                      log.type === 'warning' ? 'bg-yellow-500/20 text-yellow-300' :
                      'bg-blue-500/20 text-blue-300'
                    }`}>
                      {log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">{log.source}</td>
                  <td className="px-6 py-4 text-sm text-gray-300">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">No logs found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Logs', value: mockLogs.length, color: 'text-blue-400' },
          { label: 'Success', value: mockLogs.filter(l => l.type === 'success').length, color: 'text-green-400' },
          { label: 'Errors', value: mockLogs.filter(l => l.type === 'error').length, color: 'text-red-400' },
          { label: 'Warnings', value: mockLogs.filter(l => l.type === 'warning').length, color: 'text-yellow-400' },
        ].map((stat, index) => (
          <div key={index} className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-2">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
