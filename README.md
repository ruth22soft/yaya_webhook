# YaYa Wallet Webhook Integration

This project provides a secure Express.js server for receiving real-time transaction updates from YaYa Wallet using webhooks.

## Features
- HTTPS endpoint for webhook events
- Signature verification using HMAC SHA256
- Replay attack prevention (timestamp check)
- Environment variable configuration for secrets
- Ready for production deployment

## Requirements
- Node.js (v14+ recommended)
- npm
- SSL certificate (`key.pem` and `cert.pem` for local testing)
- YaYa Wallet account

## Setup

### 1. Clone the repository
```bash
git clone https://github.com/ruth22soft/yaya_webhook.git
cd yaya_webhook
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Create a `.env` file in the project root:
```
WEBHOOK_SECRET=your_random_secret
PORT=3000
```

### 4. Generate SSL certificate (local testing)
Use Git Bash or OpenSSL:
```bash
openssl req -nodes -new -x509 -keyout key.pem -out cert.pem -days 365
```

### 5. Start the server
```bash
npm start
```

## Webhook Endpoint
- **URL:** `https://yourdomain.com/webhooks/yaya-payments`
- **Method:** POST
- **Content-Type:** application/json
- **Headers:**
  - `YAYA-SIGNATURE`: HMAC SHA256 signature
  - `YAYA-TIMESTAMP`: Timestamp in milliseconds

## Security
- Signature verification ensures requests are from YaYa Wallet
- Timestamp check prevents replay attacks
- Secret is stored in environment variables
- (Optional) Restrict access to YaYa Wallet IP addresses

## Registering Your Webhook
1. Deploy your server with a public HTTPS URL
2. Log in to YaYa Wallet dashboard
3. Go to the Webhooks section in API & Security
4. Register your endpoint URL

## Testing
- Use Postman or curl to send test POST requests
- Ensure signature and timestamp verification works

## License
MIT

## Author
ruth22soft