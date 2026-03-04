const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const si = require('systeminformation');
const moment = require('moment');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Sistem verilerini toplama fonksiyonları
async function getSystemData() {
  try {
    const [cpu, mem, disk, network, processes, currentLoad, osInfo] = await Promise.all([
      si.cpu(),
      si.mem(),
      si.fsSize(),
      si.networkStats(),
      si.processes(),
      si.currentLoad(),
      si.osInfo()
    ]);

    // CPU kullanımını daha doğru hesapla
    let cpuUsage = 0;
    if (currentLoad.cpus && currentLoad.cpus.length > 0) {
      // Tüm çekirdeklerin ortalamasını al
      const totalLoad = currentLoad.cpus.reduce((sum, cpu) => sum + cpu.load, 0);
      cpuUsage = (totalLoad / currentLoad.cpus.length).toFixed(2);
    } else {
      // Fallback olarak currentLoad kullan ama 100'ü geçmemesini sağla
      cpuUsage = Math.min(currentLoad.currentLoad, 100).toFixed(2);
    }

    return {
      cpu: {
        manufacturer: cpu.manufacturer,
        brand: cpu.brand,
        speed: cpu.speed,
        cores: cpu.cores,
        usage: cpuUsage
      },
      memory: {
        total: (mem.total / (1024 ** 3)).toFixed(2), // GB
        used: (mem.used / (1024 ** 3)).toFixed(2),
        free: (mem.free / (1024 ** 3)).toFixed(2),
        usagePercent: ((mem.used / mem.total) * 100).toFixed(2),
        active: (mem.active / (1024 ** 3)).toFixed(2),
        available: (mem.available / (1024 ** 3)).toFixed(2)
      },
      disk: disk.map(d => ({
        fs: d.fs,
        type: d.type,
        size: (d.size / (1024 ** 3)).toFixed(2),
        used: (d.used / (1024 ** 3)).toFixed(2),
        available: (d.available / (1024 ** 3)).toFixed(2),
        usePercent: d.use.toFixed(2)
      })),
      network: network.map(n => ({
        iface: n.iface,
        rxSec: (n.rx_sec / 1024).toFixed(2), // KB/s
        txSec: (n.tx_sec / 1024).toFixed(2)
      })),
      processes: {
        all: processes.all,
        running: processes.running,
        blocked: processes.blocked,
        sleeping: processes.sleeping,
        list: processes.list
          .filter(p => p.cpu > 0 || p.mem > 0.1)
          .sort((a, b) => b.cpu - a.cpu)
          .slice(0, 50)
          .map(p => ({
            pid: p.pid,
            name: p.name,
            cpu: p.cpu.toFixed(2),
            mem: p.mem.toFixed(2),
            memMB: ((p.mem * mem.total) / (100 * 1024 * 1024)).toFixed(2),
            state: p.state,
            started: p.started,
            user: p.user
          }))
      },
      os: {
        platform: osInfo.platform,
        distro: osInfo.distro,
        release: osInfo.release,
        arch: osInfo.arch,
        hostname: osInfo.hostname
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Veri toplama hatası:', error);
    return null;
  }
}

// AI Analiz fonksiyonu
function analyzeSystemData(data) {
  const warnings = [];
  const suggestions = [];

  // CPU Analizi
  if (data.cpu.usage > 80) {
    warnings.push({
      type: 'critical',
      category: 'CPU',
      message: `CPU kullanımı kritik seviyede: %${data.cpu.usage}`,
      severity: 'high'
    });
    suggestions.push('Yüksek CPU kullanan uygulamaları kapatmayı düşünün.');
  } else if (data.cpu.usage > 70) {
    warnings.push({
      type: 'warning',
      category: 'CPU',
      message: `CPU kullanımı yüksek: %${data.cpu.usage}`,
      severity: 'medium'
    });
  }

  // RAM Analizi
  if (data.memory.usagePercent > 85) {
    warnings.push({
      type: 'critical',
      category: 'RAM',
      message: `RAM kullanımı kritik seviyede: %${data.memory.usagePercent}`,
      severity: 'high'
    });
    suggestions.push('Gereksiz uygulamaları kapatarak RAM boşaltın.');
  } else if (data.memory.usagePercent > 75) {
    warnings.push({
      type: 'warning',
      category: 'RAM',
      message: `RAM kullanımı yüksek: %${data.memory.usagePercent}`,
      severity: 'medium'
    });
  }

  // Disk Analizi
  data.disk.forEach(d => {
    if (d.usePercent > 90) {
      warnings.push({
        type: 'critical',
        category: 'Disk',
        message: `${d.fs} diski neredeyse dolu: %${d.usePercent}`,
        severity: 'high'
      });
      suggestions.push(`${d.fs} diskinde yer açmak için gereksiz dosyaları silin.`);
    } else if (d.usePercent > 80) {
      warnings.push({
        type: 'warning',
        category: 'Disk',
        message: `${d.fs} disk kullanımı yüksek: %${d.usePercent}`,
        severity: 'medium'
      });
    }
  });

  // Process Analizi
  const topProcesses = data.processes.list.slice(0, 5);
  topProcesses.forEach(p => {
    if (parseFloat(p.cpu) > 50) {
      warnings.push({
        type: 'info',
        category: 'Process',
        message: `${p.name} yüksek CPU kullanıyor: %${p.cpu}`,
        severity: 'low'
      });
    }
    if (parseFloat(p.memMB) > 500) {
      warnings.push({
        type: 'info',
        category: 'Process',
        message: `${p.name} yüksek RAM kullanıyor: ${p.memMB} MB`,
        severity: 'low'
      });
    }
  });

  // Ağ Trafiği Analizi
  data.network.forEach(n => {
    const totalTraffic = parseFloat(n.rxSec) + parseFloat(n.txSec);
    if (totalTraffic > 1024) { // 1 MB/s üzeri
      warnings.push({
        type: 'info',
        category: 'Network',
        message: `${n.iface} yoğun ağ trafiği: ${(totalTraffic / 1024).toFixed(2)} MB/s`,
        severity: 'low'
      });
    }
  });

  // Genel Durum
  let status = 'excellent';
  if (warnings.some(w => w.severity === 'high')) {
    status = 'critical';
  } else if (warnings.some(w => w.severity === 'medium')) {
    status = 'warning';
  } else if (warnings.length > 0) {
    status = 'good';
  }

  return {
    status,
    warnings,
    suggestions,
    summary: `Sistem durumu: ${status}. ${warnings.length} uyarı, ${suggestions.length} öneri.`,
    timestamp: new Date().toISOString()
  };
}

// Socket.io bağlantıları
io.on('connection', (socket) => {
  console.log('Yeni istemci bağlandı:', socket.id);

  // Her 2 saniyede bir sistem verilerini gönder
  const interval = setInterval(async () => {
    const data = await getSystemData();
    if (data) {
      const analysis = analyzeSystemData(data);
      socket.emit('systemData', { ...data, analysis });
    }
  }, 2000);

  socket.on('disconnect', () => {
    console.log('İstemci bağlantısı kesildi:', socket.id);
    clearInterval(interval);
  });

  socket.on('requestSnapshot', async () => {
    const data = await getSystemData();
    const analysis = analyzeSystemData(data);
    socket.emit('snapshotData', { ...data, analysis });
  });
});

// REST API endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/api/system', async (req, res) => {
  const data = await getSystemData();
  const analysis = analyzeSystemData(data);
  res.json({ ...data, analysis });
});

// Export endpoints
app.post('/api/export/csv', async (req, res) => {
  const { Parser } = require('json2csv');
  const data = await getSystemData();
  
  try {
    const parser = new Parser();
    const csv = parser.parse(data.processes.list);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=system-report.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/export/json', async (req, res) => {
  const data = await getSystemData();
  const analysis = analyzeSystemData(data);
  
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=system-report.json');
  res.json({ ...data, analysis });
});

// Process kill endpoint
app.post('/api/process/kill', async (req, res) => {
  const { pid } = req.body;
  
  if (!pid) {
    return res.status(400).json({ error: 'PID gereklidir' });
  }

  try {
    // Windows için taskkill komutu
    const { exec } = require('child_process');
    
    exec(`taskkill /F /PID ${pid}`, (error, stdout, stderr) => {
      if (error) {
        console.error('Process sonlandırma hatası:', error);
        return res.status(500).json({ 
          error: 'Process sonlandırılamadı', 
          details: stderr || error.message 
        });
      }
      
      res.json({ 
        success: true, 
        message: `Process ${pid} başarıyla sonlandırıldı`,
        output: stdout
      });
    });
  } catch (error) {
    console.error('Process kill hatası:', error);
    res.status(500).json({ error: error.message });
  }
});

// RAM Optimizasyonu endpoint
app.post('/api/optimize/ram', async (req, res) => {
  const { exec } = require('child_process');
  
  try {
    const data = await getSystemData();
    const killedProcesses = [];
    const errors = [];
    
    // Kritik olmayan ve yüksek RAM kullanan uygulamaları bul
    const criticalProcesses = ['explorer.exe', 'svchost.exe', 'system', 'registry', 'dwm.exe', 'csrss.exe', 'winlogon.exe', 'services.exe', 'lsass.exe', 'smss.exe'];
    
    const targetProcesses = data.processes.list
      .filter(p => {
        const memMB = parseFloat(p.memMB);
        const isNotCritical = !criticalProcesses.some(critical => p.name.toLowerCase().includes(critical.toLowerCase()));
        return memMB > 200 && isNotCritical; // 200MB üzeri ve kritik değil
      })
      .sort((a, b) => parseFloat(b.memMB) - parseFloat(a.memMB))
      .slice(0, 5); // En çok RAM kullanan 5 uygulama
    
    // Process'leri sonlandır
    for (const process of targetProcesses) {
      try {
        await new Promise((resolve, reject) => {
          exec(`taskkill /F /PID ${process.pid}`, (error, stdout, stderr) => {
            if (error) {
              errors.push({ name: process.name, pid: process.pid, error: stderr || error.message });
              reject(error);
            } else {
              killedProcesses.push({ name: process.name, pid: process.pid, memMB: process.memMB });
              resolve(stdout);
            }
          });
        });
      } catch (err) {
        // Hata zaten errors dizisine eklendi
      }
    }
    
    const freedRAM = killedProcesses.reduce((sum, p) => sum + parseFloat(p.memMB), 0);
    
    res.json({
      success: true,
      message: `RAM optimizasyonu tamamlandı. ${freedRAM.toFixed(2)} MB RAM boşaltıldı.`,
      killedProcesses,
      errors,
      freedRAM: freedRAM.toFixed(2)
    });
  } catch (error) {
    console.error('RAM optimizasyon hatası:', error);
    res.status(500).json({ error: error.message });
  }
});

// CPU Optimizasyonu endpoint
app.post('/api/optimize/cpu', async (req, res) => {
  const { exec } = require('child_process');
  
  try {
    const data = await getSystemData();
    const killedProcesses = [];
    const errors = [];
    
    // Kritik olmayan ve yüksek CPU kullanan uygulamaları bul
    const criticalProcesses = ['explorer.exe', 'svchost.exe', 'system', 'registry', 'dwm.exe', 'csrss.exe', 'winlogon.exe', 'services.exe', 'lsass.exe', 'smss.exe'];
    
    const targetProcesses = data.processes.list
      .filter(p => {
        const cpu = parseFloat(p.cpu);
        const isNotCritical = !criticalProcesses.some(critical => p.name.toLowerCase().includes(critical.toLowerCase()));
        return cpu > 10 && isNotCritical; // %10 üzeri CPU ve kritik değil
      })
      .sort((a, b) => parseFloat(b.cpu) - parseFloat(a.cpu))
      .slice(0, 5); // En çok CPU kullanan 5 uygulama
    
    // Process'leri sonlandır
    for (const process of targetProcesses) {
      try {
        await new Promise((resolve, reject) => {
          exec(`taskkill /F /PID ${process.pid}`, (error, stdout, stderr) => {
            if (error) {
              errors.push({ name: process.name, pid: process.pid, error: stderr || error.message });
              reject(error);
            } else {
              killedProcesses.push({ name: process.name, pid: process.pid, cpu: process.cpu });
              resolve(stdout);
            }
          });
        });
      } catch (err) {
        // Hata zaten errors dizisine eklendi
      }
    }
    
    const freedCPU = killedProcesses.reduce((sum, p) => sum + parseFloat(p.cpu), 0);
    
    res.json({
      success: true,
      message: `CPU optimizasyonu tamamlandı. %${freedCPU.toFixed(2)} CPU yükü azaltıldı.`,
      killedProcesses,
      errors,
      freedCPU: freedCPU.toFixed(2)
    });
  } catch (error) {
    console.error('CPU optimizasyon hatası:', error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server ${PORT} portunda çalışıyor`);
  console.log(`📊 Dashboard: http://localhost:3000`);
});
