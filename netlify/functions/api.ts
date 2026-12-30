import express from "express";
import serverless from "serverless-http";
import { createApiApp } from "../../server/app.ts";

const wrapper = express();

// Normalize Netlify Function proxy paths (/.netlify/functions/api/...) to /api/...
wrapper.use((req, _res, next) => {
  if (req.url.startsWith("/.netlify/functions/api")) {
    const stripped = req.url.slice("/.netlify/functions/api".length) || "/";
    req.url = stripped.startsWith("/api")
      ? stripped
      : `/api${stripped.startsWith("/") ? "" : "/"}${stripped}`;
  } else if (!req.url.startsWith("/api")) {
    req.url = `/api${req.url.startsWith("/") ? "" : "/"}${req.url}`;
  }
  next();
});

wrapper.use(createApiApp());

export const handler = serverless(wrapper, {
  binary: ["image/*", "audio/*", "application/octet-stream"],
});
