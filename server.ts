import "dotenv/config";
import express from "express";
import path from "path";
import net from "net";
import { createServer as createViteServer } from "vite";
import apiRoutes from "./server/api/routes";

function getAvailablePort(startPort: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.unref();
    server.on("error", () => {
      resolve(getAvailablePort(startPort + 1));
    });
    server.listen(startPort, "0.0.0.0", () => {
      const { port } = server.address() as net.AddressInfo;
      server.close(() => resolve(port));
    });
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3001;
  const availablePort = await getAvailablePort(PORT);

  app.use(express.json());

  // API routes
  app.use("/api", apiRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const hmrPort = await getAvailablePort(24678);
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: "0.0.0.0",
        hmr: { port: hmrPort },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(availablePort, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${availablePort}`);
  });
}

startServer();
