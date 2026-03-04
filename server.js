const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const PORT = process.env.PORT || 3000;
const ROOT = process.cwd();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
};

const resolveFilePath = (reqPath) => {
  if (reqPath === "/" || reqPath === "") {
    const fallback = path.join(ROOT, "todo.html");
    return fs.existsSync(fallback) ? "todo.html" : "index.html";
  }
  return decodeURIComponent(reqPath.replace(/^\//, ""));
};

const isSafePath = (relativePath) => {
  const normalized = path.normalize(relativePath);
  return !normalized.startsWith("..") && !path.isAbsolute(normalized);
};

const server = http.createServer((req, res) => {
  const parsedPath = url.parse(req.url).pathname;
  const relative = resolveFilePath(parsedPath);
  const filePath = path.join(ROOT, relative);

  if (!isSafePath(relative)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || "text/plain; charset=utf-8";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Simple To-Do running at http://localhost:${PORT}`);
});
