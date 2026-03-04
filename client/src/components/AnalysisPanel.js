import React, { useState } from 'react';
import { AlertTriangle, Info, AlertCircle, CheckCircle, Cpu, MemoryStick } from 'lucide-react';
import axios from 'axios';

const AnalysisPanel = ({ analysis }) => {
  const [optimizing, setOptimizing] = useState(null);

  const handleOptimizeRAM = async () => {
    const confirmed = window.confirm(
      '🧹 RAM Optimizasyonu\n\n' +
      'Bu işlem yüksek RAM kullanan gereksiz uygulamaları kapatacak.\n\n' +
      '⚠️ Uyarı: Kaydedilmemiş veriler kaybolabilir!\n\n' +
      'Devam etmek istiyor musunuz?'
    );

    if (!confirmed) return;

    setOptimizing('ram');
    try {
      const response = await axios.post('/api/optimize/ram');
      const result = response.data;
      
      let message = `✅ ${result.message}\n\n`;
      
      if (result.killedProcesses.length > 0) {
        message += '📋 Kapatılan Uygulamalar:\n';
        result.killedProcesses.forEach(p => {
          message += `• ${p.name} (${p.memMB} MB)\n`;
        });
      }
      
      if (result.errors.length > 0) {
        message += '\n⚠️ Kapatılamayan Uygulamalar:\n';
        result.errors.forEach(e => {
          message += `• ${e.name}\n`;
        });
      }
      
      alert(message);
    } catch (error) {
      console.error('RAM optimizasyon hatası:', error);
      alert(`❌ Hata: ${error.response?.data?.error || error.message}`);
    } finally {
      setOptimizing(null);
    }
  };

  const handleOptimizeCPU = async () => {
    const confirmed = window.confirm(
      '⚡ CPU Optimizasyonu\n\n' +
      'Bu işlem yüksek CPU kullanan gereksiz uygulamaları kapatacak.\n\n' +
      '⚠️ Uyarı: Kaydedilmemiş veriler kaybolabilir!\n\n' +
      'Devam etmek istiyor musunuz?'
    );

    if (!confirmed) return;

    setOptimizing('cpu');
    try {
      const response = await axios.post('/api/optimize/cpu');
      const result = response.data;
      
      let message = `✅ ${result.message}\n\n`;
      
      if (result.killedProcesses.length > 0) {
        message += '📋 Kapatılan Uygulamalar:\n';
        result.killedProcesses.forEach(p => {
          message += `• ${p.name} (${p.cpu}% CPU)\n`;
        });
      }
      
      if (result.errors.length > 0) {
        message += '\n⚠️ Kapatılamayan Uygulamalar:\n';
        result.errors.forEach(e => {
          message += `• ${e.name}\n`;
        });
      }
      
      alert(message);
    } catch (error) {
      console.error('CPU optimizasyon hatası:', error);
      alert(`❌ Hata: ${error.response?.data?.error || error.message}`);
    } finally {
      setOptimizing(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent':
        return 'from-green-500 to-green-600';
      case 'good':
        return 'from-blue-500 to-blue-600';
      case 'warning':
        return 'from-yellow-500 to-yellow-600';
      case 'critical':
        return 'from-red-500 to-red-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return <CheckCircle className="w-6 h-6" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6" />;
      case 'critical':
        return <AlertCircle className="w-6 h-6" />;
      default:
        return <Info className="w-6 h-6" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'border-red-500 bg-red-900 bg-opacity-20';
      case 'medium':
        return 'border-yellow-500 bg-yellow-900 bg-opacity-20';
      case 'low':
        return 'border-blue-500 bg-blue-900 bg-opacity-20';
      default:
        return 'border-gray-500 bg-gray-900 bg-opacity-20';
    }
  };

  return (
    <div className="mb-8">
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg bg-gradient-to-br ${getStatusColor(analysis.status)}`}>
              {getStatusIcon(analysis.status)}
            </div>
            <div>
              <h2 className="text-2xl font-bold">AI Sistem Analizi</h2>
              <p className="text-gray-400">{analysis.summary}</p>
            </div>
          </div>
          
          {/* Optimizasyon Butonları */}
          <div className="flex gap-3">
            <button
              onClick={handleOptimizeRAM}
              disabled={optimizing !== null}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-purple-500/50"
              title="Yüksek RAM kullanan gereksiz uygulamaları kapat"
            >
              <MemoryStick className="w-5 h-5" />
              {optimizing === 'ram' ? '🔄 İşleniyor...' : '🧹 RAM\'i Optimize Et'}
            </button>
            
            <button
              onClick={handleOptimizeCPU}
              disabled={optimizing !== null}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-blue-500/50"
              title="Yüksek CPU kullanan gereksiz uygulamaları kapat"
            >
              <Cpu className="w-5 h-5" />
              {optimizing === 'cpu' ? '🔄 İşleniyor...' : '⚡ CPU\'yu Optimize Et'}
            </button>
          </div>
        </div>

        {/* Uyarılar */}
        {analysis.warnings && analysis.warnings.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              Uyarılar ({analysis.warnings.length})
            </h3>
            <div className="space-y-2">
              {analysis.warnings.map((warning, idx) => (
                <div 
                  key={idx} 
                  className={`p-3 rounded-lg border ${getSeverityColor(warning.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-semibold text-sm">{warning.category}</span>
                      <p className="text-sm mt-1">{warning.message}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      warning.severity === 'high' ? 'bg-red-600' :
                      warning.severity === 'medium' ? 'bg-yellow-600' :
                      'bg-blue-600'
                    }`}>
                      {warning.severity === 'high' ? 'KRİTİK' :
                       warning.severity === 'medium' ? 'ORTA' :
                       'BİLGİ'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Öneriler */}
        {analysis.suggestions && analysis.suggestions.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-400" />
              Öneriler ({analysis.suggestions.length})
            </h3>
            <ul className="space-y-2">
              {analysis.suggestions.map((suggestion, idx) => (
                <li 
                  key={idx} 
                  className="flex items-start gap-2 p-3 rounded-lg bg-blue-900 bg-opacity-20 border border-blue-500"
                >
                  <span className="text-blue-400 mt-0.5">→</span>
                  <span className="text-sm">{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {analysis.warnings.length === 0 && analysis.suggestions.length === 0 && (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-3" />
            <p className="text-lg font-semibold text-green-400">Sistem Mükemmel Durumda!</p>
            <p className="text-gray-400 mt-2">Herhangi bir uyarı veya öneri bulunmamaktadır.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisPanel;
