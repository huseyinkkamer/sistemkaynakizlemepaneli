import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const RAMChart = ({ data }) => {
  const chartData = {
    labels: ['Kullanılan', 'Boş'],
    datasets: [
      {
        data: [parseFloat(data.used), parseFloat(data.free)],
        backgroundColor: [
          'rgba(168, 85, 247, 0.8)',
          'rgba(59, 130, 246, 0.8)',
        ],
        borderColor: [
          'rgba(168, 85, 247, 1)',
          'rgba(59, 130, 246, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: '#fff',
          padding: 15,
        }
      },
      title: {
        display: true,
        text: 'RAM Dağılımı',
        color: '#fff',
        font: {
          size: 16,
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.label + ': ' + context.parsed + ' GB';
          }
        }
      }
    },
  };

  return (
    <div className="glass rounded-xl p-6 h-80 flex flex-col">
      <div className="flex-1">
        <Pie data={chartData} options={options} />
      </div>
      <div className="mt-4 text-center">
        <div className="text-sm text-gray-400">Toplam RAM</div>
        <div className="text-2xl font-bold">{data.total} GB</div>
      </div>
    </div>
  );
};

export default RAMChart;
