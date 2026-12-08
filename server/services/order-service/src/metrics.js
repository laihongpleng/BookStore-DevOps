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
  const end = httpDuration.startTimer();
  res.on("finish", () => {
    const route = req.route?.path
      ? (req.baseUrl || "") + req.route.path
      : "unmatched";
    end({ method: req.method, route, status_code: res.statusCode });
  });
  next();
}

export async function metricsHandler(req, res) {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
}