#!/usr/bin/env node
/**
 * Health Check Script
 *
 * Checks the health of all services (API, Database, Redis)
 *
 * Usage: node scripts/check-health.js
 */

const http = require('http');
const https = require('https');

// ANSI color codes
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
};

// Configuration
const API_URL = process.env.API_URL || 'http://localhost:3000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3001';

/**
 * Make HTTP request
 */
function httpRequest(url, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          body: data,
        });
      });
    });

    req.on('error', reject);
    req.setTimeout(timeout, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

/**
 * Check API health
 */
async function checkAPI() {
  try {
    const response = await httpRequest(`${API_URL}/health`);

    if (response.statusCode === 200) {
      try {
        const health = JSON.parse(response.body);
        console.log(`${colors.green}✓ API${colors.reset}`);
        console.log(`  URL: ${API_URL}`);
        console.log(`  Status: Healthy`);

        if (health.database) {
          console.log(`  Database: ${health.database.status || 'up'}`);
        }
        if (health.redis) {
          console.log(`  Redis: ${health.redis.status || 'up'}`);
        }
        console.log('');
        return true;
      } catch {
        console.log(`${colors.green}✓ API${colors.reset}`);
        console.log(`  URL: ${API_URL}`);
        console.log(`  Status: Healthy (raw response)`);
        console.log('');
        return true;
      }
    } else {
      console.log(`${colors.yellow}⚠  API${colors.reset}`);
      console.log(`  URL: ${API_URL}`);
      console.log(`  Status: ${response.statusCode}`);
      console.log('');
      return false;
    }
  } catch (error) {
    console.log(`${colors.red}✗ API${colors.reset}`);
    console.log(`  URL: ${API_URL}`);
    console.log(`  Error: ${error.message}`);
    console.log('');
    return false;
  }
}

/**
 * Check Frontend health
 */
async function checkFrontend() {
  try {
    const response = await httpRequest(FRONTEND_URL);

    if (response.statusCode === 200) {
      console.log(`${colors.green}✓ Frontend${colors.reset}`);
      console.log(`  URL: ${FRONTEND_URL}`);
      console.log(`  Status: Healthy`);
      console.log('');
      return true;
    } else {
      console.log(`${colors.yellow}⚠  Frontend${colors.reset}`);
      console.log(`  URL: ${FRONTEND_URL}`);
      console.log(`  Status: ${response.statusCode}`);
      console.log('');
      return false;
    }
  } catch (error) {
    console.log(`${colors.yellow}⚠  Frontend${colors.reset}`);
    console.log(`  URL: ${FRONTEND_URL}`);
    console.log(`  Error: ${error.message}`);
    console.log('');
    return false;
  }
}

/**
 * Main health check
 */
async function main() {
  console.log('');
  console.log(`${colors.blue}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log(`${colors.blue}Health Check${colors.reset}`);
  console.log(`${colors.blue}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
  console.log('');

  const results = [];

  // Check API
  results.push(await checkAPI());

  // Check Frontend
  results.push(await checkFrontend());

  // Summary
  console.log('─'.repeat(50));
  const allHealthy = results.every((r) => r === true);

  if (allHealthy) {
    console.log(`${colors.green}✓ All services are healthy${colors.reset}`);
    console.log('');
    process.exit(0);
  } else {
    console.log(`${colors.yellow}⚠  Some services are unhealthy${colors.reset}`);
    console.log('');
    process.exit(1);
  }
}

// Run health check
main().catch((error) => {
  console.error(`${colors.red}Health check failed:${colors.reset}`, error);
  process.exit(1);
});
