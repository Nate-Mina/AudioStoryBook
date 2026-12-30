import express from "express";
import path from "path";
import {
  createApiApp,
  isProductionRuntime,
  TOKEN_SECRET_MISSING_MESSAGE,
} from "./server/app.ts";

async function startServer() {
  const app = createApiApp();
  const PORT = Number(process.env.PORT || 3000);

  if (!isProductionRuntime()) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Storybook Managed Agent Studio running on http://localhost:${PORT}`);
    if (isProductionRuntime() && (process.env.FILE_TOKEN_SECRET || "").trim().length < 16) {
      console.error("[config]", TOKEN_SECRET_MISSING_MESSAGE);
    }
  });
}

startServer();
