import React, { useState } from 'react';
import { Download, FileText, FileJson, File } from 'lucide-react';
import axios from 'axios';

const ExportPanel = ({ data }) => {
  const [exporting, setExporting] = useState(false);

  const exportCSV = async () => {
    setExporting(true);
    try {
      const response = await axios.post('/api/export/csv', {}, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `sistem-raporu-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('CSV export hatası:', error);
      alert('CSV export sırasında bir hata oluştu');
    } finally {
      setExporting(false);
    }
  };

  const exportJSON = async () => {
    setExporting(true);
    try {
      const response = await axios.post('/api/export/json', {}, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `sistem-raporu-${Date.now()}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('JSON export hatası:', error);
      alert('JSON export sırasında bir hata oluştu');
    } finally {
      setExporting(false);
    }
  };

  const exportPDF = () => {
    alert('PDF export özelliği yakında eklenecek!');
  };

  return (
    <div className="glass rounded-xl p-6 mt-8">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <Download className="w-6 h-6" />
        Rapor Dışa Aktarma
      </h2>
      <p className="text-gray-400 mb-6">
        Sistem verilerini farklı formatlarda dışa aktarabilirsiniz
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={exportCSV}
          disabled={exporting}
          className="flex items-center justify-center gap-3 p-4 bg-green-600 hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileText className="w-5 h-5" />
          <span className="font-semibold">CSV İndir</span>
        </button>

        <button
          onClick={exportJSON}
          disabled={exporting}
          className="flex items-center justify-center gap-3 p-4 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileJson className="w-5 h-5" />
          <span className="font-semibold">JSON İndir</span>
        </button>

        <button
          onClick={exportPDF}
          disabled={exporting}
          className="flex items-center justify-center gap-3 p-4 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <File className="w-5 h-5" />
          <span className="font-semibold">PDF İndir</span>
        </button>
      </div>

      {exporting && (
        <div className="mt-4 text-center text-sm text-gray-400">
          Rapor hazırlanıyor...
        </div>
      )}
    </div>
  );
};

export default ExportPanel;
