import http from 'http';

function checkUrl(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, length: data.length, data });
      });
    }).on('error', reject);
  });
}

async function verify() {
  const routes = [
    '/',
    '/community',
    '/management',
    '/staff',
    '/events',
    '/partners',
    '/payouts',
    '/gallery',
    '/admin/inbox',
    '/dev/discord-debug',
  ];
  console.log('Testing dev server responses:');
  for (const r of routes) {
    const res = await checkUrl(`http://localhost:5173${r}`);
    console.log(`Route: ${r.padEnd(18)} -> Status: ${res.statusCode}, Body size: ${res.length} bytes`);
    if (res.statusCode !== 200 || !res.data.includes('<div id="root"></div>')) {
      console.error(`FAILED: ${r}`);
      process.exit(1);
    }
  }
  const apiEndpoints = [
    '/api/health',
    '/api/discord/status',
    '/api/discord/community-stats',
    '/api/discord/management',
    '/api/discord/channels',
    '/api/auth/config-status',
    '/api/auth/me',
  ];
  console.log('Testing API endpoints:');
  for (const ep of apiEndpoints) {
    const res = await checkUrl(`http://localhost:5173${ep}`);
    console.log(`API:   ${ep.padEnd(28)} -> Status: ${res.statusCode}, Body size: ${res.length} bytes`);
    if (res.statusCode !== 200) {
      console.error(`FAILED API: ${ep}`);
      process.exit(1);
    }
  }
  console.log('All routes and API endpoints verified successfully!');
}

verify().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
