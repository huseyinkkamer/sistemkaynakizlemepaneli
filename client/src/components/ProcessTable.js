import React, { useState } from 'react';
import { Search, ArrowUp, ArrowDown, XCircle } from 'lucide-react';
import axios from 'axios';

const ProcessTable = ({ processes }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('cpu');
  const [sortOrder, setSortOrder] = useState('desc');
  const [killingPid, setKillingPid] = useState(null);

  const handleKillProcess = async (pid, name) => {
    const confirmed = window.confirm(
      `"${name}" uygulamasını sonlandırmak istediğinize emin misiniz?\n\nPID: ${pid}\n\n⚠️ Uyarı: Kaydedilmemiş veriler kaybolabilir!`
    );

    if (!confirmed) return;

    setKillingPid(pid);
    try {
      const response = await axios.post('/api/process/kill', { pid });
      alert(`✅ ${response.data.message}`);
      // Process listesi otomatik güncellenecek
    } catch (error) {
      console.error('Process sonlandırma hatası:', error);
      alert(`❌ Hata: ${error.response?.data?.error || error.message}`);
    } finally {
      setKillingPid(null);
    }
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const filteredProcesses = processes
    .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const aVal = parseFloat(a[sortBy]) || 0;
      const bVal = parseFloat(b[sortBy]) || 0;
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });

  const SortIcon = ({ column }) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? 
      <ArrowUp className="w-4 h-4 inline ml-1" /> : 
      <ArrowDown className="w-4 h-4 inline ml-1" />;
  };

  return (
    <div className="glass rounded-xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Çalışan Uygulamalar</h2>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Uygulama ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-dark-card border border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-border">
              <th className="text-left py-3 px-4 cursor-pointer hover:text-blue-400" onClick={() => handleSort('name')}>
                Uygulama Adı <SortIcon column="name" />
              </th>
              <th className="text-left py-3 px-4 cursor-pointer hover:text-blue-400" onClick={() => handleSort('pid')}>
                PID <SortIcon column="pid" />
              </th>
              <th className="text-left py-3 px-4 cursor-pointer hover:text-blue-400" onClick={() => handleSort('cpu')}>
                CPU % <SortIcon column="cpu" />
              </th>
              <th className="text-left py-3 px-4 cursor-pointer hover:text-blue-400" onClick={() => handleSort('memMB')}>
                RAM (MB) <SortIcon column="memMB" />
              </th>
              <th className="text-left py-3 px-4">Durum</th>
              <th className="text-left py-3 px-4">Kullanıcı</th>
              <th className="text-center py-3 px-4">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {filteredProcesses.map((process, idx) => {
              const cpuVal = parseFloat(process.cpu);
              const memVal = parseFloat(process.memMB);
              const isHighCPU = cpuVal > 50;
              const isHighMem = memVal > 500;

              return (
                <tr 
                  key={idx} 
                  className={`border-b border-dark-border hover:bg-dark-card transition-colors ${
                    isHighCPU || isHighMem ? 'bg-red-900 bg-opacity-10' : ''
                  }`}
                >
                  <td className="py-3 px-4 font-medium">{process.name}</td>
                  <td className="py-3 px-4 text-gray-400">{process.pid}</td>
                  <td className={`py-3 px-4 font-semibold ${isHighCPU ? 'text-red-400' : 'text-green-400'}`}>
                    {process.cpu}%
                  </td>
                  <td className={`py-3 px-4 font-semibold ${isHighMem ? 'text-red-400' : 'text-blue-400'}`}>
                    {process.memMB} MB
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      process.state === 'running' ? 'bg-green-900 text-green-300' :
                      process.state === 'sleeping' ? 'bg-blue-900 text-blue-300' :
                      'bg-gray-700 text-gray-300'
                    }`}>
                      {process.state}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{process.user || 'N/A'}</td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleKillProcess(process.pid, process.name)}
                      disabled={killingPid === process.pid}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 mx-auto"
                      title="Görevi Sonlandır"
                    >
                      <XCircle className="w-3 h-3" />
                      {killingPid === process.pid ? 'Sonlandırılıyor...' : 'Sonlandır'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 text-sm text-gray-400">
        Toplam {filteredProcesses.length} uygulama gösteriliyor
      </div>
    </div>
  );
};

export default ProcessTable;
