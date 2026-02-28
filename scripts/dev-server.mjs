import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promises as fs } from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const port = Number.parseInt(process.env.PORT ?? "5173", 10);
const host = process.env.HOST ?? "127.0.0.1";

const mimeTypes = {
  ".3ds": "application/octet-stream",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

function sanitizePathname(urlPathname) {
  const normalized = path.posix.normalize(urlPathname);
  if (normalized.startsWith("../") || normalized.includes("/../")) {
    return null;
  }
  return normalized;
}

async function resolveFilePath(urlPathname) {
  const safePathname = sanitizePathname(urlPathname);
  if (!safePathname) {
    return null;
  }

  const relativePath = safePathname === "/" ? "/index.html" : safePathname;
  const absolutePath = path.join(rootDir, relativePath);
  const normalizedAbsolutePath = path.normalize(absolutePath);

  if (!normalizedAbsolutePath.startsWith(rootDir)) {
    return null;
  }

  return normalizedAbsolutePath;
}

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url ?? "/", `http://${req.headers.host}`);
    const filePath = await resolveFilePath(requestUrl.pathname);

    if (!filePath) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    const stat = await fs.stat(filePath).catch(() => null);

    if (!stat || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = mimeTypes[ext] ?? "application/octet-stream";
    const fileBuffer = await fs.readFile(filePath);

    res.writeHead(200, { "Content-Type": mimeType });
    res.end(fileBuffer);
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Server Error: ${error.message}`);
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Try: PORT=5174 npm run dev`);
    return;
  }

  if (error.code === "EACCES" || error.code === "EPERM") {
    console.error(`Cannot bind to ${host}:${port}. Try another HOST/PORT, for example:`);
    console.error("HOST=127.0.0.1 PORT=5174 npm run dev");
    return;
  }

  console.error("Server startup failed:", error);
});

server.listen(port, host, () => {
  console.log(`Three.js starter server running at http://${host}:${port}`);
});
