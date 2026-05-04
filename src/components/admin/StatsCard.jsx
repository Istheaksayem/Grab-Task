'use client';

import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function StatsCard({ title, value, change, trend, icon: Icon, gradient }) {
  return (
    <div className="card hover:shadow-lg transition-all">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mb-2">{value}</h3>
          <div className="flex items-center gap-1">
            {trend === 'up' ? (
              <ArrowUpRight size={16} className="text-green-500" />
            ) : (
              <ArrowDownRight size={16} className="text-red-500" />
            )}
            <span
              className={`text-sm font-semibold ${
                trend === 'up' ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {change}
            </span>
            <span className="text-sm text-gray-500 ml-1">vs last period</span>
          </div>
        </div>
        <div
          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center`}
        >
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );
}
