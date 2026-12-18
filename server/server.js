// Zero-dependency Node.js REST API + static demo server.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { validateStep, submitApplication, sampleApplications, COVERAGE_TYPES, CONTACT_PREFS, STEPS } = require("../lib/onboarding");

const PORT = process.env.PORT || 3003;

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(fs.readFileSync(path.join(__dirname, "..", "public", "index.html")));
  }
  if (req.url === "/api/health") return sendJson(res, 200, { status: "ok", sampleDataOnly: true });
  if (req.url === "/api/options") return sendJson(res, 200, { coverageTypes: COVERAGE_TYPES, contactPreferences: CONTACT_PREFS, steps: STEPS });
  if (req.url === "/api/applications" && req.method === "GET")
    return sendJson(res, 200, { applications: sampleApplications, sampleDataOnly: true });

  if ((req.url === "/api/validate-step" || req.url === "/api/onboarding") && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => { body += chunk; if (body.length > 10000) req.destroy(); });
    req.on("end", () => {
      let data;
      try { data = JSON.parse(body || "{}"); } catch { return sendJson(res, 400, { error: "Invalid JSON." }); }
      if (req.url === "/api/validate-step") {
        const result = validateStep(data.step, data.values || {});
        return sendJson(res, result.valid ? 200 : 422, result);
      }
      const result = submitApplication(data);
      return sendJson(res, result.ok ? 201 : 422, result);
    });
    return;
  }
  sendJson(res, 404, { error: "Not found." });
});

if (require.main === module) server.listen(PORT, () => console.log(`Customer Onboarding Workflow at http://localhost:${PORT}`));
module.exports = server;
