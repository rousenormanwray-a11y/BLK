<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - ONESHOT</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: white;
        }
        
        .header {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            padding: 1rem 2rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .header-content {
            display: flex;
            justify-content: space-between;
            align-items: center;
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .logo {
            font-size: 1.5rem;
            font-weight: bold;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        
        .container {
            max-width: 1200px;
            margin: 2rem auto;
            padding: 0 2rem;
        }
        
        .dashboard-header {
            text-align: center;
            margin-bottom: 3rem;
        }
        
        .dashboard-header h1 {
            font-size: 2.5rem;
            margin-bottom: 0.5rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .dashboard-header p {
            opacity: 0.8;
            font-size: 1.1rem;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-bottom: 3rem;
        }
        
        .stat-card {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 1.5rem;
            text-align: center;
            border: 1px solid rgba(255, 255, 255, 0.2);
            transition: transform 0.3s ease;
        }
        
        .stat-card:hover {
            transform: translateY(-5px);
        }
        
        .stat-icon {
            font-size: 2.5rem;
            margin-bottom: 1rem;
        }
        
        .stat-value {
            font-size: 2rem;
            font-weight: bold;
            margin-bottom: 0.5rem;
        }
        
        .stat-label {
            opacity: 0.8;
            font-size: 0.9rem;
        }
        
        .admin-actions {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
        }
        
        .action-card {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 1.5rem;
            border: 1px solid rgba(255, 255, 255, 0.2);
            transition: transform 0.3s ease;
        }
        
        .action-card:hover {
            transform: translateY(-3px);
        }
        
        .action-card h3 {
            margin-bottom: 1rem;
            color: #ffd700;
        }
        
        .action-list {
            list-style: none;
        }
        
        .action-list li {
            padding: 0.5rem 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .action-list li:last-child {
            border-bottom: none;
        }
        
        .action-list a {
            color: white;
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            transition: color 0.3s ease;
        }
        
        .action-list a:hover {
            color: #ffd700;
        }
        
        .btn {
            display: inline-block;
            padding: 0.8rem 1.5rem;
            background: linear-gradient(45deg, #ff6b6b, #ee5a24);
            color: white;
            text-decoration: none;
            border-radius: 10px;
            font-weight: 600;
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
        }
        
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
        
        .btn-secondary {
            background: linear-gradient(45deg, #667eea, #764ba2);
        }
        
        .api-info {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 1.5rem;
            margin-top: 2rem;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .api-info h3 {
            margin-bottom: 1rem;
            color: #ffd700;
        }
        
        .api-endpoint {
            background: rgba(0, 0, 0, 0.3);
            padding: 0.5rem;
            border-radius: 5px;
            font-family: monospace;
            margin: 0.5rem 0;
            font-size: 0.9rem;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="header-content">
            <div class="logo">👑 ONESHOT Admin</div>
            <div class="user-info">
                <span>Welcome, Admin!</span>
                <a href="/" class="btn btn-secondary">🏠 Home</a>
            </div>
        </div>
    </div>

    <div class="container">
        <div class="dashboard-header">
            <h1>Admin Dashboard</h1>
            <p>Manage your ONESHOT gaming platform</p>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">👥</div>
                <div class="stat-value" id="totalUsers">-</div>
                <div class="stat-label">Total Users</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🎯</div>
                <div class="stat-value" id="totalChallenges">-</div>
                <div class="stat-label">Active Challenges</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🏆</div>
                <div class="stat-value" id="totalTournaments">-</div>
                <div class="stat-label">Tournaments</div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">💰</div>
                <div class="stat-value" id="totalRevenue">-</div>
                <div class="stat-label">Revenue</div>
            </div>
        </div>

        <div class="admin-actions">
            <div class="action-card">
                <h3>🎮 Game Management</h3>
                <ul class="action-list">
                    <li><a href="/api/admin/challenges/process-expired">🔄 Process Expired Challenges</a></li>
                    <li><a href="/api/admin/dashboard/system-health">📊 System Health</a></li>
                    <li><a href="/api/admin/dashboard/activity-log">📝 Activity Log</a></li>
                </ul>
            </div>

            <div class="action-card">
                <h3>⚙️ Feature Management</h3>
                <ul class="action-list">
                    <li><a href="/api/admin/features">🎛️ Manage Features</a></li>
                    <li><a href="/api/admin/content">📝 Content Management</a></li>
                    <li><a href="/api/admin/settings">🔧 App Settings</a></li>
                </ul>
            </div>

            <div class="action-card">
                <h3>📊 Analytics & Reports</h3>
                <ul class="action-list">
                    <li><a href="/api/fraud-detection/dashboard">🛡️ Fraud Detection</a></li>
                    <li><a href="/api/config/analytics/performance">📈 Performance Metrics</a></li>
                    <li><a href="/api/config/analytics/engagement">👥 User Engagement</a></li>
                </ul>
            </div>

            <div class="action-card">
                <h3>🔧 System Tools</h3>
                <ul class="action-list">
                    <li><a href="/api/health">💚 Health Check</a></li>
                    <li><a href="/api/config/app">⚙️ App Configuration</a></li>
                    <li><a href="/api/config/themes">🎨 Theme Management</a></li>
                </ul>
            </div>
        </div>

        <div class="api-info">
            <h3>🔗 Quick API Access</h3>
            <p>Use these endpoints with your admin token:</p>
            <div class="api-endpoint">GET /api/admin/dashboard</div>
            <div class="api-endpoint">GET /api/admin/features</div>
            <div class="api-endpoint">GET /api/admin/settings</div>
            <div class="api-endpoint">GET /api/health</div>
        </div>
    </div>

    <script>
        // Load dashboard stats
        async function loadStats() {
            try {
                const response = await fetch('/api/admin/dashboard', {
                    headers: {
                        'Authorization': 'Bearer ' + getAdminToken(),
                        'Accept': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    document.getElementById('totalUsers').textContent = data.totalUsers || '0';
                    document.getElementById('totalChallenges').textContent = data.activeChallenges || '0';
                    document.getElementById('totalTournaments').textContent = data.totalTournaments || '0';
                    document.getElementById('totalRevenue').textContent = '₦' + (data.totalRevenue || '0');
                }
            } catch (error) {
                console.log('Stats not available yet');
            }
        }
        
        function getAdminToken() {
            // In a real implementation, this would get the token from secure storage
            return 'admin-token-placeholder';
        }
        
        // Load stats on page load
        loadStats();
    </script>
</body>
</html>

