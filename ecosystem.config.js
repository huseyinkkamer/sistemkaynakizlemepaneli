module.exports = {
  apps: [{
    name: "system-monitor-server",
    script: "./server/index.js",
    watch: false,
    env: {
      NODE_ENV: "production",
      PORT: 5000
    }
  }]
}
