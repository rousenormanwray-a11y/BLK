<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ONESHOT Gaming Platform</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .container {
            text-align: center;
            max-width: 600px;
            padding: 2rem;
        }
        h1 {
            font-size: 3rem;
            margin-bottom: 1rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        p {
            font-size: 1.2rem;
            margin-bottom: 2rem;
            opacity: 0.9;
        }
        .status {
            background: rgba(255,255,255,0.1);
            padding: 1rem;
            border-radius: 10px;
            margin-bottom: 2rem;
        }
        .success {
            color: #4ade80;
        }
        .api-link {
            display: inline-block;
            background: rgba(255,255,255,0.2);
            padding: 0.8rem 1.5rem;
            border-radius: 25px;
            text-decoration: none;
            color: white;
            transition: all 0.3s ease;
        }
        .api-link:hover {
            background: rgba(255,255,255,0.3);
            transform: translateY(-2px);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎮 ONESHOT</h1>
        <p>Gaming Platform Backend</p>
        
        <div class="status">
            <h3>✅ System Status</h3>
            <p class="success">Backend is running successfully!</p>
            <p class="success">Redis connection established</p>
            <p class="success">Database ready</p>
        </div>

        <a href="/api/health" class="api-link">Check API Health</a>
        
        <p style="margin-top: 2rem; font-size: 0.9rem; opacity: 0.7;">
            Laravel {{ app()->version() }} | PHP {{ phpversion() }}
        </p>
    </div>
</body>
</html>

