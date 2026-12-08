import client from "prom-client";

export const register = new client.Registry();

// CPU, memory, event loop, of the Node process
client.collectDefaultMetrics({ register });

// Request count + response time + status code
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register],
});

export function metricsMiddleware(req, res, next) {
  if (req.path === "/metrics") return next();
  const startedAt = Date.now();
  const end = httpDuration.startTimer();
  res.on("finish", () => {
    const route = "/" + req.originalUrl.split("?")[0].split("/").slice(1, 3).join("/");
    end({ method: req.method, route, status_code: res.statusCode });

    // one JSON log line per request, collected by Alloy and sent to Loki
    const level = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
    console.log(JSON.stringify({
      level,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration_ms: Date.now() - startedAt,
    }));
  });
  next();
}

export async function metricsHandler(req, res) {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
}