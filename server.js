'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const host = '127.0.0.1';
const port = 8766;
const htmlType = 'text/html; charset=utf-8';
const routes = new Map([
    ['/', ['observe.html', htmlType]],
    ['/observe.html', ['observe.html', htmlType]],
    ['/observer.css', ['observer.css', 'text/css; charset=utf-8']],
    ['/observer.js', ['observer.js', 'text/javascript; charset=utf-8']],
]);

const server = http.createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    const route = routes.get((request.url || '').split('?', 1)[0]);
    if (!route) {
        response.writeHead(404).end();
        return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
    }

    const [file, contentType] = route;
    fs.readFile(path.join(__dirname, file), (error, data) => {
        if (error) {
            console.error(`Cannot read ${file}: ${error.message}`);
            response.writeHead(500).end();
            return;
        }
        response.writeHead(200, { 'Content-Type': contentType, 'Content-Length': data.length });
        response.end(request.method === 'HEAD' ? undefined : data);
    });
});

server.on('error', (error) => {
    console.error(`Cannot start http://${host}:${port}/: ${error.message}`);
    process.exitCode = 1;
});
server.listen(port, host, () => console.log(`Open http://${host}:${port}/`));
