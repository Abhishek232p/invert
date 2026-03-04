import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'

const app = express()
const port = process.env.PORT || 4000
const SECRET_KEY = 'your-secret-key-should-be-in-env'

app.use(cors())
app.use(express.json())

// Mock Database
const users = []

// Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (token == null) return res.sendStatus(401)

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403)
    req.user = user
    next()
  })
}

// Auth Routes
app.post('/api/signup', (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' })
  }
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' })
  }

  const user = { 
    id: Date.now(), 
    name, 
    email, 
    password, // In production, hash this!
    bio: 'New user bio',
    avatar: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name)
  }
  users.push(user)
  
  const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' })
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar } })
})

app.post('/api/login', (req, res) => {
  const { email, password } = req.body
  const user = users.find(u => u.email === email && u.password === password)
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '1h' })
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar } })
})

app.get('/api/me', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id)
  if (!user) return res.sendStatus(404)
  res.json({ id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar })
})

app.put('/api/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id)
  if (!user) return res.sendStatus(404)
  
  const { name, bio, avatar } = req.body
  if (name) user.name = name
  if (bio) user.bio = bio
  if (avatar) user.avatar = avatar
  
  res.json({ id: user.id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar })
})

const dashboardData = {
  kpis: {
    totalItems: 12486,
    totalItemsChange: 8.2,
    lowStock: 38,
    lowStockChange: -3,
    pendingOrders: 64,
    inFulfillment: 27,
    turnover: 7.4,
    turnoverChange: 0.6,
  },
  stockTrend: {
    range7d: [
      { label: 'Mon', stock: 920 },
      { label: 'Tue', stock: 860 },
      { label: 'Wed', stock: 840 },
      { label: 'Thu', stock: 790 },
      { label: 'Fri', stock: 770 },
      { label: 'Sat', stock: 760 },
      { label: 'Sun', stock: 745 },
    ],
    range30d: [],
    range90d: [],
  },
  aiInsights: [
    {
      id: 1,
      message: 'Predicted stock-out in 5 days for SKU-1042 (Wireless Mouse)',
      confidence: 92,
    },
    {
      id: 2,
      message: 'Recommended reorder of 180 units for SKU-2108 (USB-C Hub)',
      confidence: 88,
    },
    {
      id: 3,
      message: 'Slow-moving inventory detected for 6 SKUs in Accessories',
      confidence: 81,
    },
  ],
  activity: [
    {
      id: 1,
      time: '09:32',
      user: 'AI Engine',
      action: 'Predicted stock-out risk for SKU-1042',
      type: 'ai',
    },
    {
      id: 2,
      time: '09:14',
      user: 'Alex Kim',
      action: 'Created purchase order PO-883 to Supplier NovaTrade',
      type: 'user',
    },
    {
      id: 3,
      time: '08:47',
      user: 'System',
      action: 'Synced sales data from Shopify integration',
      type: 'system',
    },
    {
      id: 4,
      time: '08:30',
      user: 'AI Engine',
      action: 'Suggested reorder quantity for 12 SKUs',
      type: 'ai',
    },
    {
      id: 5,
      time: '08:01',
      user: 'Jordan Lee',
      action: 'Adjusted safety stock levels for Warehouse East',
      type: 'user',
    },
  ],
}

dashboardData.stockTrend.range30d = [...dashboardData.stockTrend.range7d, ...dashboardData.stockTrend.range7d, ...dashboardData.stockTrend.range7d, ...dashboardData.stockTrend.range7d].slice(
  0,
  30,
)
dashboardData.stockTrend.range90d = [
  ...dashboardData.stockTrend.range30d,
  ...dashboardData.stockTrend.range30d,
  ...dashboardData.stockTrend.range30d,
].slice(0, 90)

const products = [
  {
    id: 1,
    sku: 'SKU-1042',
    name: 'Wireless Mouse Pro',
    category: 'Peripherals',
    quantity: 42,
    reorderPoint: 50,
    supplier: 'NovaTrade Supplies',
    status: 'Low stock',
    price: 39,
    leadTimeDaysMin: 5,
    leadTimeDaysMax: 7,
  },
  {
    id: 2,
    sku: 'SKU-2108',
    name: 'USB-C Hub 7-in-1',
    category: 'Accessories',
    quantity: 186,
    reorderPoint: 80,
    supplier: 'Northline Imports',
    status: 'Healthy',
    price: 59,
    leadTimeDaysMin: 7,
    leadTimeDaysMax: 10,
  },
  {
    id: 3,
    sku: 'SKU-3320',
    name: '27\" 4K Monitor',
    category: 'Displays',
    quantity: 18,
    reorderPoint: 20,
    supplier: 'VisionWare',
    status: 'Watch',
    price: 299,
    leadTimeDaysMin: 10,
    leadTimeDaysMax: 14,
  },
]

const productForecast = {
  'SKU-1042': [
    { label: 'Today', stock: 42 },
    { label: '+3d', stock: 38 },
    { label: '+5d', stock: 31 },
    { label: '+7d', stock: 22 },
    { label: '+10d', stock: 14 },
    { label: '+14d', stock: 8 },
  ],
}

const reportTemplate = {
  chart: [
    { label: 'Warehouse North', value: 18 },
    { label: 'Warehouse East', value: 11 },
    { label: 'Warehouse South', value: 7 },
    { label: 'Warehouse West', value: 4 },
  ],
  summary: [
    'Over the last 30 days, SmartStock identified 40 low stock instances across your network. Warehouse North generated the highest number of alerts, driven mainly by peripherals and accessories. Warehouse West operated within safe thresholds with only a few short-lived dips below reorder points.',
    'AI recommends increasing safety stock for fast-moving SKUs stored in Warehouse North and East while gradually reducing overstock in Warehouse South. These adjustments are projected to improve network-wide inventory turnover by approximately 0.4x over the next quarter.',
  ],
}

app.get('/api/dashboard', (request, response) => {
  response.json(dashboardData)
})

app.get('/api/products', (request, response) => {
  response.json(products)
})

app.get('/api/products/:sku', (request, response) => {
  const sku = request.params.sku
  const product = products.find((item) => item.sku === sku)

  if (!product) {
    response.status(404).json({ error: 'Product not found' })
    return
  }

  response.json({
    product,
    forecast: productForecast[sku] ?? productForecast['SKU-1042'],
  })
})

app.post('/api/reports/nlq', (request, response) => {
  const query = String(request.body.query || '').trim()
  if (!query) {
    response.status(400).json({ error: 'Query is required' })
    return
  }

  response.json({
    query,
    chart: reportTemplate.chart,
    summary: reportTemplate.summary,
  })
})

app.listen(port, () => {
  console.log(`SmartStock IMS API listening on http://localhost:${port}`)
})

