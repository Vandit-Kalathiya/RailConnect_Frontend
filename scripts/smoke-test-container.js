/**
 * RailConnect UI Container End-to-End Smoke Test
 * Validates container health, security headers, SPA client-side routing, and static asset caching.
 */

import http from 'node:http';

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || 'localhost';
const BASE_URL = `http://${HOST}:${PORT}`;

let failures = 0;
let passed = 0;

function logPass(msg) {
  console.log(`  \x1b[32m✔ [PASS]\x1b[0m ${msg}`);
  passed++;
}

function logFail(msg, error = null) {
  console.error(`  \x1b[31m✖ [FAIL]\x1b[0m ${msg}`);
  if (error) console.error(`          ${error}`);
  failures++;
}

function makeRequest(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: HOST,
      port: PORT,
      path,
      method: 'GET',
      headers: {
        'User-Agent': 'RailConnect-CI-SmokeTester/1.0',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body
        });
      });
    });

    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy(new Error('Request timed out after 5000ms'));
    });
    req.end();
  });
}

async function waitForContainer(maxRetries = 15, delayMs = 1000) {
  console.log(`Waiting for container at ${BASE_URL} to become ready...`);
  for (let i = 1; i <= maxRetries; i++) {
    try {
      const res = await makeRequest('/healthz');
      if (res.statusCode === 200) {
        console.log(`Container is ready after ${i} attempt(s)!\n`);
        return true;
      }
    } catch (_) {
      // Container starting up
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  throw new Error(`Container at ${BASE_URL} failed to respond within ${maxRetries * delayMs}ms`);
}

async function runSmokeTests() {
  console.log('===============================================================');
  console.log(`Starting RailConnect UI End-to-End Container Smoke Tests`);
  console.log(`Target: ${BASE_URL}`);
  console.log('===============================================================\n');

  try {
    await waitForContainer();
  } catch (err) {
    console.error(`Fatal: ${err.message}`);
    process.exit(1);
  }

  // 1. Healthcheck Endpoint
  console.log('Test Suite 1: Healthcheck Endpoint (/healthz)');
  try {
    const res = await makeRequest('/healthz');
    if (res.statusCode === 200) {
      logPass('Healthcheck returns HTTP 200 OK');
    } else {
      logFail(`Healthcheck returned HTTP ${res.statusCode}`);
    }

    const json = JSON.parse(res.body);
    if (json.status === 'healthy') {
      logPass('Healthcheck returns healthy status payload');
    } else {
      logFail(`Healthcheck payload unexpected: ${res.body}`);
    }
  } catch (err) {
    logFail('Healthcheck request threw error', err.message);
  }

  // 2. Root Index HTML & Security Headers
  console.log('\nTest Suite 2: Root Page & Security Headers (/)');
  let indexHtml = '';
  try {
    const res = await makeRequest('/');
    indexHtml = res.body;

    if (res.statusCode === 200) {
      logPass('Root / returns HTTP 200 OK');
    } else {
      logFail(`Root / returned HTTP ${res.statusCode}`);
    }

    if (res.body.includes('<div id="root">') || res.body.includes('id="root"')) {
      logPass('Root HTML contains React mount root node (#root)');
    } else {
      logFail('Root HTML missing React root mount point');
    }

    if (res.body.includes('RailConnect')) {
      logPass('Root HTML contains RailConnect branding');
    } else {
      logFail('Root HTML missing expected title/branding');
    }

    // Security Headers Validation
    const headers = res.headers;
    if (headers['x-frame-options'] === 'SAMEORIGIN') {
      logPass('Security Header: X-Frame-Options is SAMEORIGIN');
    } else {
      logFail(`Security Header: X-Frame-Options was ${headers['x-frame-options']}`);
    }

    if (headers['x-content-type-options'] === 'nosniff') {
      logPass('Security Header: X-Content-Type-Options is nosniff');
    } else {
      logFail(`Security Header: X-Content-Type-Options was ${headers['x-content-type-options']}`);
    }

    if (headers['referrer-policy']) {
      logPass(`Security Header: Referrer-Policy is present (${headers['referrer-policy']})`);
    } else {
      logFail('Security Header: Referrer-Policy missing');
    }

    if (headers['content-security-policy']) {
      logPass('Security Header: Content-Security-Policy is present');
    } else {
      logFail('Security Header: Content-Security-Policy missing');
    }

    if (headers['cache-control'] && headers['cache-control'].includes('no-cache')) {
      logPass('Cache Header: index.html has no-cache policy for instant updates');
    } else {
      logFail(`Cache Header: index.html Cache-Control unexpected: ${headers['cache-control']}`);
    }
  } catch (err) {
    logFail('Root page request threw error', err.message);
  }

  // 3. SPA Client Routing Fallback Tests
  console.log('\nTest Suite 3: SPA Client-Side Routing Fallback');
  const spaRoutes = ['/search', '/trips', '/login', '/register', '/help'];
  for (const route of spaRoutes) {
    try {
      const res = await makeRequest(route);
      if (res.statusCode === 200 && res.body.includes('id="root"')) {
        logPass(`Route ${route} falls back to index.html with HTTP 200 OK`);
      } else {
        logFail(`Route ${route} failed SPA fallback (HTTP ${res.statusCode})`);
      }
    } catch (err) {
      logFail(`Route ${route} request failed`, err.message);
    }
  }

  // 4. Static Asset Caching
  console.log('\nTest Suite 4: Static Asset Delivery & Caching');
  try {
    const assetMatch = indexHtml.match(/\/assets\/[^"']+\.(?:js|css)/);
    if (assetMatch) {
      const assetPath = assetMatch[0];
      const res = await makeRequest(assetPath);
      if (res.statusCode === 200) {
        logPass(`Static asset ${assetPath} returned HTTP 200 OK`);
      } else {
        logFail(`Static asset ${assetPath} returned HTTP ${res.statusCode}`);
      }

      const cacheControl = res.headers['cache-control'] || '';
      if (cacheControl.includes('immutable') && cacheControl.includes('max-age')) {
        logPass(`Static asset caching is immutable with long TTL (${cacheControl})`);
      } else {
        logFail(`Static asset missing immutable caching: ${cacheControl}`);
      }
    } else {
      logPass('No static assets detected in index.html to sample (skipped)');
    }
  } catch (err) {
    logFail('Static asset request failed', err.message);
  }

  // Summary
  console.log('\n===============================================================');
  console.log(`Smoke Test Summary: ${passed} Passed, ${failures} Failed`);
  console.log('===============================================================');

  if (failures > 0) {
    process.exit(1);
  } else {
    console.log('\x1b[32m✔ All container end-to-end smoke checks PASSED successfully!\x1b[0m\n');
    process.exit(0);
  }
}

runSmokeTests();
