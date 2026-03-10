const http    = require("http");
const https   = require("https");
const url     = require("url");

const API_KEY = "1697|2hlOHLNmvN7dFRrAynP2pIlzddhrrYbGqJ9M986L1e6978ed";
const PORT    = process.env.PORT || 3000;

const server = http.createServer((req, res) => {

  // ── CORS headers — allow your website to call this server ──
  res.setHeader("Access-Control-Allow-Origin",  "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // ── Browser preflight check ──
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // ── Health check ──
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Platform A.L.A.G.A. SMS Proxy is running ✅");
    return;
  }

  // ── SMS send endpoint ──
  if (req.method === "POST" && req.url === "/send-sms") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      try {
        const { phone, message } = JSON.parse(body);

        if (!phone || !message) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: false, error: "phone and message are required" }));
          return;
        }

        // Normalize: 09XXXXXXXXX → 639XXXXXXXXX
        const normalized = phone.replace(/^0/, "63").replace(/^\+/, "");

        if (!/^639\d{9}$/.test(normalized)) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: false, error: "Invalid PH phone number: " + phone }));
          return;
        }

        const payload = JSON.stringify({
          recipient: normalized,
          sender_id: "PhilSMS",
          type:      "plain",
          message:   message
        });

        const options = {
          hostname: "dashboard.philsms.com",
          path:     "/api/v3/sms/send",
          method:   "POST",
          headers: {
            "Content-Type":   "application/json",
            "Authorization":  "Bearer " + API_KEY,
            "Content-Length": Buffer.byteLength(payload)
          }
        };

        const apiReq = https.request(options, (apiRes) => {
          let data = "";
          apiRes.on("data", c => data += c);
          apiRes.on("end", () => {
            try {
              const json = JSON.parse(data);
              console.log(`SMS → ${normalized}:`, json);
              const success = json.status === "success";
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ success, message: json.message || "", data: json }));
            } catch(e) {
              res.writeHead(500, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ success: false, error: "Bad response from PhilSMS" }));
            }
          });
        });

        apiReq.on("error", err => {
          console.error("PhilSMS error:", err.message);
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: false, error: err.message }));
        });

        apiReq.write(payload);
        apiReq.end();

      } catch(e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: false, error: "Invalid JSON body" }));
      }
    });
    return;
  }

  // ── 404 ──
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log("✅ SMS Proxy running on port " + PORT);
});
