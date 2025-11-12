const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// In-memory storage (in production, you would use a database)
let users = [];
let queries = [];
let officers = [];

// Helper function to generate IDs
const generateId = () => Date.now() + Math.floor(Math.random() * 10000);

// Helper function to save data to file (for persistence)
const saveData = async () => {
  try {
    await fs.writeFile(path.join(__dirname, 'data.json'), JSON.stringify({
      users,
      queries,
      officers
    }, null, 2));
  } catch (error) {
    console.error('Error saving data:', error);
  }
};

// Helper function to load data from file
const loadData = async () => {
  try {
    const data = await fs.readFile(path.join(__dirname, 'data.json'), 'utf8');
    const parsed = JSON.parse(data);
    users = parsed.users || [];
    queries = parsed.queries || [];
    officers = parsed.officers || [];
  } catch (error) {
    console.log('No existing data file found, starting fresh');
  }
};

// Load data on startup
loadData();

// Routes

// Serve frontend files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'dashboard.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'login.html'));
});

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AgriAssist API is running' });
});

// Authentication
app.post('/api/auth/register', (req, res) => {
  const { name, phone, location, role } = req.body;
  
  if (!name || !phone || !role) {
    return res.status(400).json({ error: 'Name, phone, and role are required' });
  }
  
  const user = {
    id: generateId(),
    name,
    phone,
    location: location || '',
    role,
    joinedAt: new Date().toISOString(),
    token: 'token_' + generateId()
  };
  
  users.push(user);
  saveData();
  
  res.json({ user, token: user.token });
});

app.post('/api/auth/login', (req, res) => {
  const { phone, code, role } = req.body;
  
  if (role === 'farmer') {
    const user = users.find(u => u.phone === phone && u.role === 'farmer');
    if (user) {
      return res.json({ user, token: user.token });
    }
  } else if (role === 'officer') {
    // For demo purposes, we'll accept any officer code
    const validCodes = ['OFFICER123', 'AGRI2024', 'SUPPORT567'];
    if (validCodes.includes(code)) {
      const officer = {
        id: generateId(),
        name: 'Demo Officer',
        code,
        department: 'Agricultural Extension',
        role: 'officer',
        joinedAt: new Date().toISOString(),
        token: 'token_' + generateId()
      };
      
      officers.push(officer);
      saveData();
      
      return res.json({ user: officer, token: officer.token });
    }
  }
  
  res.status(401).json({ error: 'Invalid credentials' });
});

app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const user = [...users, ...officers].find(u => u.token === token);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  res.json({ user });
});

// Queries
app.post('/api/queries/submit', (req, res) => {
  const { name, phone, location, cropType, text, category } = req.body;
  
  const query = {
    id: generateId(),
    name,
    phone,
    location: location || '',
    cropType: cropType || '',
    text,
    category: category || 'general',
    createdAt: new Date().toISOString(),
    status: 'open',
    urgency: 'normal',
    assignedTo: null,
    reply: null,
    repliedAt: null
  };
  
  queries.push(query);
  saveData();
  
  res.json({ query });
});

app.get('/api/queries/history', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const user = [...users, ...officers].find(u => u.token === token);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  // For farmers, only return their own queries
  // For officers, return all queries
  let userQueries = [];
  if (user.role === 'farmer') {
    userQueries = queries.filter(q => q.phone === user.phone);
  } else {
    userQueries = queries;
  }
  
  res.json(userQueries);
});

app.get('/api/queries/:id', (req, res) => {
  const { id } = req.params;
  const query = queries.find(q => q.id == id);
  
  if (!query) {
    return res.status(404).json({ error: 'Query not found' });
  }
  
  res.json({ query });
});

app.put('/api/queries/:id/assign', (req, res) => {
  const { id } = req.params;
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const officer = officers.find(o => o.token === token);
  
  if (!officer) {
    return res.status(401).json({ error: 'Invalid token or not an officer' });
  }
  
  const query = queries.find(q => q.id == id);
  
  if (!query) {
    return res.status(404).json({ error: 'Query not found' });
  }
  
  query.status = 'assigned';
  query.assignedTo = officer.name;
  query.assignedAt = new Date().toISOString();
  
  saveData();
  
  res.json({ query });
});

app.put('/api/queries/:id/reply', (req, res) => {
  const { id } = req.params;
  const { reply } = req.body;
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const officer = officers.find(o => o.token === token);
  
  if (!officer) {
    return res.status(401).json({ error: 'Invalid token or not an officer' });
  }
  
  const query = queries.find(q => q.id == id);
  
  if (!query) {
    return res.status(404).json({ error: 'Query not found' });
  }
  
  query.reply = reply;
  query.repliedAt = new Date().toISOString();
  query.status = 'resolved';
  
  saveData();
  
  res.json({ query });
});

// Statistics
app.get('/api/queries/statistics/overview', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const officer = officers.find(o => o.token === token);
  
  if (!officer) {
    return res.status(401).json({ error: 'Invalid token or not an officer' });
  }
  
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  const stats = {
    total: queries.length,
    open: queries.filter(q => q.status === 'open').length,
    assigned: queries.filter(q => q.status === 'assigned').length,
    resolved: queries.filter(q => q.status === 'resolved').length,
    urgent: queries.filter(q => q.urgency === 'high' && q.status !== 'resolved').length,
    thisWeek: queries.filter(q => new Date(q.createdAt) >= weekAgo).length
  };
  
  res.json(stats);
});

// Upload endpoints (stubbed for now)
app.post('/api/upload/image', (req, res) => {
  res.json({ url: 'https://via.placeholder.com/300' });
});

app.post('/api/upload/voice', (req, res) => {
  res.json({ url: 'https://www.w3schools.com/html/horse.mp3' });
});

// Weather and market endpoints (stubbed for now)
app.get('/api/weather', (req, res) => {
  res.json({
    location: 'Hyderabad, Telangana',
    temperature: 32,
    condition: 'Sunny',
    humidity: 45,
    forecast: [
      { day: 'Today', high: 32, low: 24, condition: 'Sunny' },
      { day: 'Tomorrow', high: 30, low: 23, condition: 'Partly Cloudy' },
      { day: 'Wednesday', high: 29, low: 22, condition: 'Rainy' }
    ]
  });
});

app.get('/api/market-prices', (req, res) => {
  res.json({
    crops: [
      { name: 'Rice', price: 2500, unit: 'per quintal', change: '+2.5%' },
      { name: 'Wheat', price: 2200, unit: 'per quintal', change: '-1.2%' },
      { name: 'Cotton', price: 5500, unit: 'per quintal', change: '+3.8%' },
      { name: 'Maize', price: 1800, unit: 'per quintal', change: '+0.5%' }
    ]
  });
});

// AI Analysis endpoints (stubbed for now)
app.post('/api/ai-analysis', (req, res) => {
  res.json({
    analysis: 'Based on your query about yellowing rice leaves, this could be a sign of nitrogen deficiency or a fungal infection. I recommend testing soil pH and applying appropriate fertilizer.',
    recommendations: [
      'Test soil pH levels',
      'Apply nitrogen-rich fertilizer',
      'Check for proper drainage',
      'Consult local agricultural extension office if symptoms persist'
    ]
  });
});

// Chat endpoints (stubbed for now)
app.post('/api/chat/message', (req, res) => {
  const { message } = req.body;
  res.json({
    response: `Thank you for your message: "${message}". This is a simulated AI response. In a full implementation, this would connect to an AI service like GPT or Gemini.`
  });
});

app.get('/api/chat/history', (req, res) => {
  res.json({
    messages: [
      { role: 'user', content: 'Hello, I need help with my crop', timestamp: new Date().toISOString() },
      { role: 'assistant', content: 'Hello! I\'m here to help you with your agricultural questions. What specific issue are you facing with your crop?', timestamp: new Date().toISOString() }
    ]
  });
});

app.post('/api/chat/quick-question', (req, res) => {
  res.json({
    answer: 'For quick questions, our AI suggests checking soil moisture levels and ensuring proper drainage. If the problem persists, please submit a detailed query with images if possible.'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to access the application`);
});