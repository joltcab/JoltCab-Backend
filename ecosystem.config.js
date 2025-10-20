module.exports = {
  apps: [{
    name: 'joltcab-api',
    script: './server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/home/joltcab/logs/error.log',
    out_file: '/home/joltcab/logs/out.log',
    log_file: '/home/joltcab/logs/combined.log',
    time: true,
    max_memory_restart: '500M',
    autorestart: true,
    watch: false,
    ignore_watch: ['node_modules', 'logs', '*.log'],
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
