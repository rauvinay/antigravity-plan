/**
 * WebServicers — Next.js Server Entrypoint
 * Per 00-MASTER-INDEX-AND-EXECUTION-GUIDE.md Section 3.2
 *
 * Single-listener server binding to `process.env.PORT` for
 * CloudLinux Passenger / LiteSpeed "Setup Node.js App" startup.
 * One unified Next.js App Router application — no separate frontend/backend servers.
 */

import { createServer } from "next/server";
import next from "next";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const isDev = process.env.NODE_ENV !== "production";
const app = next({ dev: isDev, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    return handle(req, res);
  }).listen(process.env.PORT || 3000, (err) => {
    if (err) throw err;
    console.log(
      `> WebServicers ready on http://localhost:${process.env.PORT || 3000} (${process.env.NODE_ENV || "development"})`
    );
  });
});
