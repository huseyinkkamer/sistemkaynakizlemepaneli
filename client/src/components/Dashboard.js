import React, { useState, useEffect } from 'react';
import { Cpu, HardDrive, Activity, Network, Download, Upload } from 'lucide-react';
import StatCard from './StatCard';
import ProcessTable from './ProcessTable';
import CPUChart from './CPUChart';
import RAMChart from './RAMChart';
import TopProcessesChart from './TopProcessesChart';
import AnalysisPanel from './AnalysisPanel';
import ExportPanel from './ExportPanel';

const Dashboard = ({ data, socket }) => {
  const [cpuHistory, setCpuHistory] = useState([]);
  const [networkHistory, setNetworkHistory] = useState([]);

  useEffect(() => {
    if (data && data.cpu) {
      setCpuHistory(prev => {
        const newHistory = [...prev, parseFloat(data.cpu.usage)];
        return newHistory.slice(-60); // Son 60 veri
      });
    }

    if (data && data.network && data.network.length > 0) {
      const totalRx = data.network.reduce((sum, n) => sum + parseFloat(n.rxSec), 0);
      const totalTx = data.network.reduce((sum, n) => sum + parseFloat(n.txSec), 0);
      
      setNetworkHistory(prev => {
        const newHistory = [...prev, { rx: totalRx, tx: totalTx, time: new Date() }];
        return newHistory.slice(-60);
      });
    }
  }, [data]);

  if (!data) return null;

  const primaryDisk = data.disk && data.disk.length > 0 ? data.disk[0] : null;
  const totalNetworkRx = data.network.reduce((sum, n) => sum + parseFloat(n.rxSec), 0);
  const totalNetworkTx = data.network.reduce((sum, n) => sum + parseFloat(n.txSec), 0);

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <header className="mb-8">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                Sistem Kaynak İzleme Paneli
              </h1>
              <p className="text-gray-400 mt-2">
                {data.os.platform} • {data.os.distro} • {data.os.hostname}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400">Son Güncelleme</div>
              <div className="text-lg font-semibold text-green-400">
                {new Date(data.timestamp).toLocaleTimeString('tr-TR')}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="CPU Kullanımı"
          value={`${data.cpu.usage}%`}
          icon={<Cpu className="w-8 h-8" />}
          color="blue"
          subtitle={`${data.cpu.cores} Çekirdek • ${data.cpu.speed} GHz`}
          trend={cpuHistory}
        />
        <StatCard
          title="RAM Kullanımı"
          value={`${data.memory.usagePercent}%`}
          icon={<Activity className="w-8 h-8" />}
          color="purple"
          subtitle={`${data.memory.used} GB / ${data.memory.total} GB`}
          trend={null}
        />
        <StatCard
          title="Disk Kullanımı"
          value={primaryDisk ? `${primaryDisk.usePercent}%` : 'N/A'}
          icon={<HardDrive className="w-8 h-8" />}
          color="green"
          subtitle={primaryDisk ? `${primaryDisk.used} GB / ${primaryDisk.size} GB` : ''}
          trend={null}
        />
        <StatCard
          title="Ağ Trafiği"
          value={`${(totalNetworkRx + totalNetworkTx).toFixed(1)} KB/s`}
          icon={<Network className="w-8 h-8" />}
          color="orange"
          subtitle={
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1">
                <Download className="w-3 h-3" /> {totalNetworkRx.toFixed(1)} KB/s
              </span>
              <span className="flex items-center gap-1">
                <Upload className="w-3 h-3" /> {totalNetworkTx.toFixed(1)} KB/s
              </span>
            </div>
          }
          trend={null}
        />
      </div>

      {/* Analysis Panel */}
      {data.analysis && <AnalysisPanel analysis={data.analysis} />}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <CPUChart data={cpuHistory} />
        </div>
        <div>
          <RAMChart data={data.memory} />
        </div>
      </div>

      {/* Top Processes Chart */}
      <div className="mb-8">
        <TopProcessesChart processes={data.processes.list.slice(0, 10)} />
      </div>

      {/* Process Table */}
      <ProcessTable processes={data.processes.list} />

      {/* Export Panel */}
      <ExportPanel data={data} />
    </div>
  );
};

export default Dashboard;
