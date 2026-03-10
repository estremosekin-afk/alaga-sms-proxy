# Platform A.L.A.G.A. — SMS Proxy Server

This is a tiny Node.js server that forwards SMS requests from the browser to PhilSMS.
It's needed because browsers cannot call the PhilSMS API directly (CORS restriction).

## Deploy on Render.com (free, no credit card)

1. Push this folder to a GitHub repository
2. Go to https://render.com and sign up with GitHub
3. Click "New +" → "Web Service"
4. Select your repository
5. Set:
   - **Build Command:** (leave empty)
   - **Start Command:** `node server.js`
   - **Plan:** Free
6. Click "Create Web Service"
7. Wait ~2 minutes → copy your URL (e.g. https://alaga-sms-proxy.onrender.com)
8. Paste that URL in your script.js (see SMS_PROXY_URL)

## Endpoint

POST /send-sms
Body: { "phone": "09171234567", "message": "Hello!" }
