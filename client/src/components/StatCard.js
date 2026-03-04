import React from 'react';

const StatCard = ({ title, value, icon, color, subtitle, trend }) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
  };

  return (
    <div className="glass rounded-xl p-6 hover:scale-105 transition-transform duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]} bg-opacity-20`}>
          {icon}
        </div>
        {trend && trend.length > 0 && (
          <div className="flex items-end h-8 gap-0.5">
            {trend.slice(-15).map((val, idx) => (
              <div
                key={idx}
                className={`w-1 bg-gradient-to-t ${colorClasses[color]} rounded-full opacity-60`}
                style={{ height: `${Math.min(val, 100)}%` }}
              />
            ))}
          </div>
        )}
      </div>
      <div>
        <h3 className="text-gray-400 text-sm mb-1">{title}</h3>
        <div className="text-3xl font-bold mb-1">{value}</div>
        {subtitle && (
          <div className="text-xs text-gray-500">{subtitle}</div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
