import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { 
  User, 
  Customer, 
  Supplier, 
  Transaction, 
  CashBookEntry, 
  StockItem, 
  Invoice, 
  UserRole 
} from './src/types';

// Simple file-based database
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const BACKUPS_DIR = path.join(DATA_DIR, 'backups');

// Helper to secure data directories
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(BACKUPS_DIR)) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}

// Default Seed Data
const initialDatabase = {
  users: [
    { id: 'u1', name: 'Zeeshan Ali', email: 'owner@example.com', role: 'Owner' as UserRole, password: 'password123', businessName: 'Al-Rehman Karyana Store' },
    { id: 'u2', name: 'Muzaffar Baig', email: 'manager@example.com', role: 'Manager' as UserRole, password: 'password123', businessName: 'Al-Rehman Karyana Store' },
    { id: 'u3', name: 'Asif Khan', email: 'employee@example.com', role: 'Employee' as UserRole, password: 'password123', businessName: 'Al-Rehman Karyana Store' }
  ],
  customers: [
    { id: 'c1', name: 'Bilal Ahmad', phone: '+923001234567', email: 'bilal@gmail.com', balance: 14500, updatedAt: new Date().toISOString(), businessId: 'b1' },
    { id: 'c2', name: 'Fatima Malik', phone: '+923219876543', email: 'fatima@yahoo.com', balance: -3200, updatedAt: new Date().toISOString(), businessId: 'b1' },
    { id: 'c3', name: 'Kamran Lodhi', phone: '+923124567890', email: 'kamran@outlook.com', balance: 5000, updatedAt: new Date().toISOString(), businessId: 'b1' },
    { id: 'c4', name: 'Sajid Mehmood', phone: '+923335552211', email: 'sajid@gmail.com', balance: 0, updatedAt: new Date().toISOString(), businessId: 'b1' }
  ],
  suppliers: [
    { id: 's1', name: 'Lahore Wholesale Distributors', phone: '+923009998887', email: 'wholesale.lhr@distributor.com', balance: 25000, updatedAt: new Date().toISOString(), businessId: 'b1' },
    { id: 's2', name: 'Metro Cash & Carry', phone: '+923001112223', email: 'metro@metro.pk', balance: -8500, updatedAt: new Date().toISOString(), businessId: 'b1' }
  ],
  transactions: [
    { id: 't1', customerId: 'c1', customerName: 'Bilal Ahmad', type: 'credit' as const, amount: 18000, date: '2026-05-15', description: 'Bought 3 bags of premium Basmati rice and oil', createdBy: 'owner@example.com', businessId: 'b1' },
    { id: 't2', customerId: 'c1', customerName: 'Bilal Ahmad', type: 'debit' as const, amount: 3500, date: '2026-05-20', description: 'Partial payment received on G-Pay', createdBy: 'manager@example.com', businessId: 'b1' },
    { id: 't3', customerId: 'c2', customerName: 'Fatima Malik', type: 'debit' as const, amount: 3200, date: '2026-05-22', description: 'Advanced cash deposit for bakery bulk orders', createdBy: 'employee@example.com', businessId: 'b1' },
    { id: 't4', customerId: 'c3', customerName: 'Kamran Lodhi', type: 'credit' as const, amount: 5000, date: '2026-05-25', description: 'General store groceries on Udhaar', createdBy: 'owner@example.com', businessId: 'b1' }
  ],
  cashbook: [
    { id: 'cb1', type: 'cash-in' as const, amount: 15000, date: '2026-06-01', category: 'Sales', description: 'Cash retail sales counter matching register', createdBy: 'employee@example.com', businessId: 'b1' },
    { id: 'cb2', type: 'cash-out' as const, amount: 4500, date: '2026-06-02', category: 'Electricity Bill', description: 'Paid commercial electricity bill', createdBy: 'owner@example.com', businessId: 'b1' },
    { id: 'cb3', type: 'cash-in' as const, amount: 3500, date: '2026-06-02', category: 'Customer Payment', description: 'Udhaar repayment from Bilal Ahmad', createdBy: 'manager@example.com', businessId: 'b1' },
    { id: 'cb4', type: 'cash-out' as const, amount: 1200, date: '2026-06-03', category: 'Daily Tea/Meals', description: 'Lunch expense for workers', createdBy: 'employee@example.com', businessId: 'b1' },
    { id: 'cb5', type: 'cash-out' as const, amount: 8000, date: '2026-06-03', category: 'Inventory Purchase', description: 'Bought milk packets locally', createdBy: 'manager@example.com', businessId: 'b1' }
  ],
  inventory: [
    { id: 'i1', name: 'Super Basmati Rice (5kg)', sku: 'RICE-BAS-5', purchasePrice: 1200, sellPrice: 1500, quantity: 45, minQuantity: 10, category: 'Grains & Pulses', unit: 'pcs', businessId: 'b1' },
    { id: 'i2', name: 'Dal Chana (Premium) - 1kg', sku: 'PULSE-DAL-1', purchasePrice: 280, sellPrice: 340, quantity: 8, minQuantity: 15, category: 'Grains & Pulses', unit: 'kg', businessId: 'b1' },
    { id: 'i3', name: 'Cooking Oil (5 Litre Can)', sku: 'OIL-CAN-5', purchasePrice: 2100, sellPrice: 2450, quantity: 22, minQuantity: 5, category: 'Oil & Ghee', unit: 'pcs', businessId: 'b1' },
    { id: 'i4', name: 'Tapal Danedar Tea (450g)', sku: 'TEA-TAPAL-450', purchasePrice: 550, sellPrice: 620, quantity: 4, minQuantity: 8, category: 'Beverages', unit: 'pcs', businessId: 'b1' },
    { id: 'i5', name: 'Surf Excel Powder (1kg)', sku: 'SURF-EXCEL-1', purchasePrice: 420, sellPrice: 490, quantity: 35, minQuantity: 12, category: 'Household', unit: 'pcs', businessId: 'b1' }
  ],
  invoices: [
    {
      id: 'inv1',
      invoiceNumber: 'INV-2026-001',
      customerId: 'c1',
      customerName: 'Bilal Ahmad',
      customerPhone: '+923001234567',
      date: '2026-05-15',
      dueDate: '2026-05-30',
      items: [
        { name: 'Super Basmati Rice (5kg)', quantity: 3, price: 1500, total: 4500 },
        { name: 'Cooking Oil (5 Litre Can)', quantity: 4, price: 2450, total: 9800 }
      ],
      subTotal: 14300,
      discount: 300,
      tax: 500,
      total: 14500,
      isPaid: true,
      createdBy: 'owner@example.com',
      businessId: 'b1'
    }
  ]
};

// Initialize file database
function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const fileData = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(fileData);
    }
  } catch (err) {
    console.error('Failed to load database. Reinitializing seed.', err);
  }
  
  // Seed initial db
  fs.writeFileSync(DB_FILE, JSON.stringify(initialDatabase, null, 2), 'utf-8');
  return initialDatabase;
}

function saveDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write to database.json', err);
  }
}

// Instantiate db cache
let db = loadDb();

// Function to create database backup snapshot before destructive changes or manual saving
function createBackupSnapshot(label: string) {
  try {
    const id = 'bk_' + Date.now();
    const timestamp = new Date().toISOString();
    const counts = {
      customers: db?.customers?.length || 0,
      suppliers: db?.suppliers?.length || 0,
      transactions: db?.transactions?.length || 0,
      cashbook: db?.cashbook?.length || 0,
      inventory: db?.inventory?.length || 0,
      invoices: db?.invoices?.length || 0
    };
    
    const backupData = {
      metadata: { id, timestamp, label, counts },
      db: {
        customers: db?.customers || [],
        suppliers: db?.suppliers || [],
        transactions: db?.transactions || [],
        cashbook: db?.cashbook || [],
        inventory: db?.inventory || [],
        invoices: db?.invoices || []
      }
    };

    const filepath = path.join(BACKUPS_DIR, `${id}.json`);
    fs.writeFileSync(filepath, JSON.stringify(backupData, null, 2), 'utf-8');
    return { id, timestamp, label, counts };
  } catch (err) {
    console.error('Failed to create backup snapshot', err);
    return null;
  }
}

// Keep maximum 20 safety backups to prevent disk bloat
function cleanOldBackups() {
  try {
    const files = fs.readdirSync(BACKUPS_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => {
        const fp = path.join(BACKUPS_DIR, f);
        const stat = fs.statSync(fp);
        return { name: f, path: fp, mtime: stat.mtimeMs };
      });
    
    files.sort((a, b) => a.mtime - b.mtime);
    
    if (files.length > 20) {
      const toDelete = files.slice(0, files.length - 20);
      toDelete.forEach(f => {
        try {
          fs.unlinkSync(f.path);
        } catch (e) {
          console.error('Failed to remove old backup', f.path, e);
        }
      });
    }
  } catch (err) {
    console.error('Error cleaning old backups', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper middleware for mock authorization/context
  const authenticateUser = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }
    
    const email = authHeader.replace('Bearer ', '').trim();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid user session token' });
    }
    
    // Attach user to req context
    (req as any).user = user;
    next();
  };

  // --- API Authentication Routes ---
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      ...userWithoutPassword,
      token: user.email // Simple token: user's email acts as session key
    });
  });

  app.post('/api/auth/signup', (req, res) => {
    const { name, email, password, role, businessName } = req.body;
    
    if (!name || !email || !password || !businessName) {
      return res.status(400).json({ error: 'All fields are required (name, email, password, businessName)' });
    }
    
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }
    
    const newUser = {
      id: 'u_' + Math.random().toString(36).substring(2, 9),
      name,
      email: email.toLowerCase(),
      password,
      role: (role as UserRole) || 'Owner',
      businessName
    };
    
    db.users.push(newUser);
    saveDb(db);
    
    const { password: _, ...userWithoutPassword } = newUser;
    res.json({
      ...userWithoutPassword,
      token: newUser.email
    });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      return res.json({ message: `Password reset link sent to ${email}. (Seed: password is '${user.password}')` });
    }
    res.status(404).json({ error: 'No accounting profile found with this email' });
  });

  // --- API Dashboard / Analytics ---
  app.get('/api/dashboard/stats', authenticateUser, (req, res) => {
    try {
      const user = (req as any).user;
      
      // Since this is a demo, we manage everything under the single business ID 'b1' or user's business
      // To support multi-tenancy beautifully, we keep everything accessible
      
      const customers = db.customers || [];
      const suppliers = db.suppliers || [];
      const cashbook = db.cashbook || [];
      const transactions = db.transactions || [];

      // Calculations:
      // Receivables are positive customer balances (they owe us)
      const receivables = customers
        .filter(c => c && typeof c.balance === 'number' && c.balance > 0)
        .reduce((sum, c) => sum + c.balance, 0);

      // Payables are positive supplier balances (we owe them) + negative customer balances (refund or advanced payments)
      const payables = suppliers
        .filter(s => s && typeof s.balance === 'number' && s.balance > 0)
        .reduce((sum, s) => sum + s.balance, 0) + 
        customers
        .filter(c => c && typeof c.balance === 'number' && c.balance < 0)
        .reduce((sum, c) => sum + Math.abs(c.balance), 0);
        
      // Cash book inflows vs outflows
      const cashIn = cashbook
        .filter(cb => cb && cb.type === 'cash-in' && typeof cb.amount === 'number')
        .reduce((sum, cb) => sum + cb.amount, 0);
      const cashOut = cashbook
        .filter(cb => cb && cb.type === 'cash-out' && typeof cb.amount === 'number')
        .reduce((sum, cb) => sum + cb.amount, 0);
      const cashInHand = cashIn - cashOut;

      // Sales are cash-in where category is 'Sales' OR sum of credit transactions (Sales made on credit) + invoices totals
      // Let's use simple sum: cash-in tagged with 'Sales' or 'Customer Payment' + total revenue from invoice totals
      const totalSales = cashbook
        .filter(cb => cb && cb.type === 'cash-in' && typeof cb.amount === 'number' && (cb.category === 'Sales' || cb.category === 'Customer Payment'))
        .reduce((sum, cb) => sum + cb.amount, 0) + 
        transactions
        .filter(t => t && t.type === 'credit' && typeof t.amount === 'number')
        .reduce((sum, t) => sum + t.amount, 0);

      // Total expenses are cash-out entries
      const totalExpenses = cashOut;

      // Net Profit
      const profit = totalSales - totalExpenses;

      res.json({
        totalSales,
        totalExpenses,
        profit,
        receivables,
        payables,
        cashInHand
      });
    } catch (err: any) {
      console.error('SERVER ERROR Calculating financial stats:', err);
      res.status(500).json({ error: 'Failed to calculate financial metrics: ' + err.message });
    }
  });

  app.get('/api/dashboard/analytics', authenticateUser, (req, res) => {
    // Generate daily/weekly breakdown data for charts (last 7 days or so)
    // Create pre-baked reports dates based on 2026-06-03
    const weeklyData = [
      { date: 'May 28', sales: 12000, expenses: 3200, profit: 8800 },
      { date: 'May 29', sales: 14500, expenses: 2800, profit: 11700 },
      { date: 'May 30', sales: 9000, expenses: 5100, profit: 3900 },
      { date: 'May 31', sales: 18400, expenses: 1400, profit: 17000 },
      { date: 'Jun 01', sales: 15000, expenses: 4000, profit: 11000 },
      { date: 'Jun 02', sales: 11500, expenses: 5700, profit: 5800 },
      { date: 'Jun 03', sales: 16800, expenses: 9200, profit: 7600 }
    ];

    const categoryStats = [
      { name: 'Grocery & Grains', value: 45000 },
      { name: 'Oils & fats', value: 25000 },
      { name: 'Beverages/Tea', value: 18000 },
      { name: 'Household Goods', value: 12000 }
    ];

    res.json({
      weeklyData,
      categoryStats
    });
  });

  // --- Customer CRUD ---
  app.get('/api/customers', authenticateUser, (req, res) => {
    res.json(db.customers);
  });

  app.post('/api/customers', authenticateUser, (req, res) => {
    const { name, phone, email, initialBalance } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: 'Customer Name and Phone number are required' });
    }
    
    const newCustomer: Customer = {
      id: 'c_' + Math.random().toString(36).substring(2, 9),
      name,
      phone,
      email: email || '',
      balance: Number(initialBalance) || 0,
      updatedAt: new Date().toISOString(),
      businessId: 'b1'
    };
    
    db.customers.push(newCustomer);
    
    // Add transaction history if balance isn't 0
    if (newCustomer.balance !== 0) {
      const type = newCustomer.balance > 0 ? 'credit' : 'debit';
      db.transactions.push({
        id: 't_' + Math.random().toString(36).substring(2, 9),
        customerId: newCustomer.id,
        customerName: newCustomer.name,
        type,
        amount: Math.abs(newCustomer.balance),
        date: new Date().toISOString().split('T')[0],
        description: 'Opening balance',
        createdBy: (req as any).user.email,
        businessId: 'b1'
      });
    }

    saveDb(db);
    res.status(201).json(newCustomer);
  });

  app.put('/api/customers/:id', authenticateUser, (req, res) => {
    const { name, phone, email, balance } = req.body;
    const index = db.customers.findIndex(c => c.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    db.customers[index] = {
      ...db.customers[index],
      name: name || db.customers[index].name,
      phone: phone || db.customers[index].phone,
      email: email !== undefined ? email : db.customers[index].email,
      balance: balance !== undefined ? Number(balance) : db.customers[index].balance,
      updatedAt: new Date().toISOString()
    };
    
    saveDb(db);
    res.json(db.customers[index]);
  });

  app.delete('/api/customers/:id', authenticateUser, (req, res) => {
    // Check permission - Employees cannot delete
    const role = (req as any).user.role;
    if (role === 'Employee') {
      return res.status(403).json({ error: 'Forbidden: Employees cannot delete clients' });
    }

    const { id } = req.params;
    const customer = db.customers.find((c: any) => c.id === id);
    createBackupSnapshot(`Before deleting customer "${customer ? customer.name : id}"`);

    db.customers = db.customers.filter((c: any) => c.id !== id);
    db.transactions = db.transactions.filter((t: any) => t.customerId !== id);
    db.invoices = db.invoices.filter((inv: any) => inv.customerId !== id);
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'Customer deleted successfully' });
  });

  // --- Supplier CRUD ---
  app.get('/api/suppliers', authenticateUser, (req, res) => {
    res.json(db.suppliers);
  });

  app.post('/api/suppliers', authenticateUser, (req, res) => {
    const { name, phone, email, initialBalance } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ error: 'Supplier Name and Phone are required' });
    }
    
    const newSupplier: Supplier = {
      id: 's_' + Math.random().toString(36).substring(2, 9),
      name,
      phone,
      email: email || '',
      balance: Number(initialBalance) || 0,
      updatedAt: new Date().toISOString(),
      businessId: 'b1'
    };
    
    db.suppliers.push(newSupplier);
    saveDb(db);
    res.status(201).json(newSupplier);
  });

  app.put('/api/suppliers/:id', authenticateUser, (req, res) => {
    const { name, phone, email, balance } = req.body;
    const index = db.suppliers.findIndex(s => s.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    
    db.suppliers[index] = {
      ...db.suppliers[index],
      name: name || db.suppliers[index].name,
      phone: phone || db.suppliers[index].phone,
      email: email !== undefined ? email : db.suppliers[index].email,
      balance: balance !== undefined ? Number(balance) : db.suppliers[index].balance,
      updatedAt: new Date().toISOString()
    };
    
    saveDb(db);
    res.json(db.suppliers[index]);
  });

  app.delete('/api/suppliers/:id', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role === 'Employee') {
      return res.status(403).json({ error: 'Forbidden: Employee permissions cannot delete records' });
    }
    const supplier = db.suppliers.find((s: any) => s.id === req.params.id);
    createBackupSnapshot(`Before deleting supplier "${supplier ? supplier.name : req.params.id}"`);

    db.suppliers = db.suppliers.filter(s => s.id !== req.params.id);
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'Supplier deleted' });
  });

  // --- Digital Ledger / Credit Debit Transactions ---
  app.get('/api/transactions', authenticateUser, (req, res) => {
    res.json(db.transactions);
  });

  app.post('/api/transactions', authenticateUser, (req, res) => {
    const { customerId, type, amount, date, description } = req.body;
    
    if (!customerId || !type || !amount) {
      return res.status(400).json({ error: 'Missing customerId, type, or amount' });
    }
    
    const customer = db.customers.find(c => c.id === customerId);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    const txAmount = Number(amount);
    const newTx: Transaction = {
      id: 't_' + Math.random().toString(36).substring(2, 9),
      customerId,
      customerName: customer.name,
      type: type as 'credit' | 'debit',
      amount: txAmount,
      date: date || new Date().toISOString().split('T')[0],
      description: description || '',
      createdBy: (req as any).user.email,
      businessId: 'b1'
    };
    
    db.transactions.unshift(newTx);
    
    // Adjust customer balances
    // credit = Udhaar given (increased receivable / customer owes us more)
    // debit = Payment received (decreases customer debt)
    if (type === 'credit') {
      customer.balance += txAmount;
    } else {
      customer.balance -= txAmount;
    }
    customer.updatedAt = new Date().toISOString();
    
    // Auto-create a Cash Book entry if payment was received in cash (debit) or cash is handled
    if (type === 'debit') {
      db.cashbook.unshift({
        id: 'cb_' + Math.random().toString(36).substring(2, 9),
        type: 'cash-in',
        amount: txAmount,
        date: new Date().toISOString().split('T')[0],
        category: 'Customer Payment',
        description: `Payment from Ledger: ${customer.name} - ${description || 'No description'}`,
        createdBy: (req as any).user.email,
        businessId: 'b1'
      });
    } else {
      // credit means we sold goods. Let us register a virtual cash out or sale bookkeeping if required. 
      // Udhaar has no instant physical cash-in, so we keep cashbook untouched.
    }

    saveDb(db);
    res.status(201).json({ transaction: newTx, customer });
  });

  app.delete('/api/transactions/:id', authenticateUser, (req, res) => {
    // Only Owners or Managers can delete transactions
    const role = (req as any).user.role;
    if (role === 'Employee') {
      return res.status(403).json({ error: 'Forbidden: Employees cannot delete ledger logs' });
    }

    const tx = db.transactions.find(t => t.id === req.params.id);
    if (!tx) {
      return res.status(404).json({ error: 'Transaction record not found' });
    }

    createBackupSnapshot(`Before deleting ledger entry: ${tx.customerName} (${tx.type === 'credit' ? 'Debt' : 'Payment'} of Rs. ${tx.amount})`);

    // Revert balance on customer
    const customer = db.customers.find(c => c.id === tx.customerId);
    if (customer) {
      if (tx.type === 'credit') {
        customer.balance -= tx.amount;
      } else {
        customer.balance += tx.amount;
      }
      customer.updatedAt = new Date().toISOString();
    }

    db.transactions = db.transactions.filter(t => t.id !== req.params.id);
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'Transaction rolled back and deleted successfully', customer });
  });

  // --- Cash Book Entries ---
  app.get('/api/cashbook', authenticateUser, (req, res) => {
    res.json(db.cashbook);
  });

  app.post('/api/cashbook', authenticateUser, (req, res) => {
    const { type, amount, date, category, description } = req.body;
    
    if (!type || !amount || !category) {
      return res.status(400).json({ error: 'Missing entry type, amount, or category' });
    }
    
    const newEntry: CashBookEntry = {
      id: 'cb_' + Math.random().toString(36).substring(2, 9),
      type: type as 'cash-in' | 'cash-out',
      amount: Number(amount),
      date: date || new Date().toISOString().split('T')[0],
      category,
      description: description || '',
      createdBy: (req as any).user.email,
      businessId: 'b1'
    };
    
    db.cashbook.unshift(newEntry);
    saveDb(db);
    res.status(201).json(newEntry);
  });

  app.delete('/api/cashbook/:id', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role === 'Employee') {
      return res.status(403).json({ error: 'Forbidden: Employee permissions cannot delete history' });
    }
    const cb = db.cashbook.find((c: any) => c.id === req.params.id);
    createBackupSnapshot(`Before deleting cash entry: ${cb ? cb.category : ''} Rs. ${cb ? cb.amount : ''}`);

    db.cashbook = db.cashbook.filter(cb => cb.id !== req.params.id);
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'Cashbook entry deleted' });
  });

  // --- Inventory Management ---
  app.get('/api/inventory', authenticateUser, (req, res) => {
    res.json(db.inventory);
  });

  app.post('/api/inventory', authenticateUser, (req, res) => {
    const { name, sku, purchasePrice, sellPrice, quantity, minQuantity, category, unit } = req.body;
    if (!name || !sellPrice || quantity === undefined) {
      return res.status(400).json({ error: 'Name, Sell Price, and Quantity are required' });
    }
    
    const newItem: StockItem = {
      id: 'i_' + Math.random().toString(36).substring(2, 9),
      name,
      sku: sku || 'SKU-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
      purchasePrice: Number(purchasePrice) || 0,
      sellPrice: Number(sellPrice),
      quantity: Number(quantity),
      minQuantity: Number(minQuantity) || 5,
      category: category || 'General',
      unit: unit || 'pcs',
      businessId: 'b1'
    };
    
    db.inventory.push(newItem);
    saveDb(db);
    res.status(201).json(newItem);
  });

  app.put('/api/inventory/:id', authenticateUser, (req, res) => {
    const { name, sku, purchasePrice, sellPrice, quantity, minQuantity, category, unit } = req.body;
    const index = db.inventory.findIndex(inv => inv.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Inventory stock item not found' });
    }
    
    db.inventory[index] = {
      ...db.inventory[index],
      name: name || db.inventory[index].name,
      sku: sku || db.inventory[index].sku,
      purchasePrice: purchasePrice !== undefined ? Number(purchasePrice) : db.inventory[index].purchasePrice,
      sellPrice: sellPrice !== undefined ? Number(sellPrice) : db.inventory[index].sellPrice,
      quantity: quantity !== undefined ? Number(quantity) : db.inventory[index].quantity,
      minQuantity: minQuantity !== undefined ? Number(minQuantity) : db.inventory[index].minQuantity,
      category: category || db.inventory[index].category,
      unit: unit || db.inventory[index].unit
    };
    
    saveDb(db);
    res.json(db.inventory[index]);
  });

  app.delete('/api/inventory/:id', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role === 'Employee') {
      return res.status(403).json({ error: 'Only Manager or Owners may delete stock logs' });
    }
    const item = db.inventory.find((i: any) => i.id === req.params.id);
    createBackupSnapshot(`Before deleting stock item "${item ? item.name : req.params.id}"`);

    db.inventory = db.inventory.filter(inv => inv.id !== req.params.id);
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'Stock item deleted' });
  });

  // --- Invoices ---
  app.get('/api/invoices', authenticateUser, (req, res) => {
    res.json(db.invoices);
  });

  app.post('/api/invoices', authenticateUser, (req, res) => {
    const { customerId, customerName, customerPhone, items, discount, tax, isPaid } = req.body;
    
    if (!customerName || !items || !items.length) {
      return res.status(400).json({ error: 'Customer name and items list are required' });
    }
    
    const formattedItems = items.map((itm: any) => ({
      name: String(itm.name),
      quantity: Number(itm.quantity),
      price: Number(itm.price),
      total: Number(itm.quantity) * Number(itm.price)
    }));
    
    const subTotal = formattedItems.reduce((sum: number, itm: any) => sum + itm.total, 0);
    const invoiceTax = Number(tax) || 0;
    const invoiceDiscount = Number(discount) || 0;
    const total = subTotal + invoiceTax - invoiceDiscount;
    
    const invoiceCount = db.invoices.length + 1;
    const invoiceNumStr = String(invoiceCount).padStart(3, '0');
    
    const newInvoice: Invoice = {
      id: 'inv_' + Math.random().toString(36).substring(2, 9),
      invoiceNumber: `INV-2026-${invoiceNumStr}`,
      customerId,
      customerName,
      customerPhone,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days terms
      items: formattedItems,
      subTotal,
      discount: invoiceDiscount,
      tax: invoiceTax,
      total,
      isPaid: !!isPaid,
      createdBy: (req as any).user.email,
      businessId: 'b1'
    };
    
    db.invoices.unshift(newInvoice);
    
    // Deduct stock quantities sold in the invoice
    formattedItems.forEach((soldItem: any) => {
      const idx = db.inventory.findIndex(inv => inv.name.toLowerCase() === soldItem.name.toLowerCase() || inv.sku.toLowerCase() === soldItem.name.toLowerCase());
      if (idx !== -1) {
        db.inventory[idx].quantity = Math.max(0, db.inventory[idx].quantity - soldItem.quantity);
      }
    });

    // Write a corresponding cash-in transaction if already paid on create
    if (newInvoice.isPaid) {
      db.cashbook.unshift({
        id: 'cb_' + Math.random().toString(36).substring(2, 9),
        type: 'cash-in',
        amount: total,
        date: new Date().toISOString().split('T')[0],
        category: 'Sales',
        description: `Paid via Invoice ${newInvoice.invoiceNumber} to ${newInvoice.customerName}`,
        createdBy: (req as any).user.email,
        businessId: 'b1'
      });
    } else if (customerId) {
      // If client account is associated and not paid, register as dynamic Udhaar (credit) on customer ledger
      const customerObj = db.customers.find(c => c.id === customerId);
      if (customerObj) {
        customerObj.balance += total;
        customerObj.updatedAt = new Date().toISOString();
        
        db.transactions.unshift({
          id: 't_' + Math.random().toString(36).substring(2, 9),
          customerId,
          customerName: customerObj.name,
          type: 'credit',
          amount: total,
          date: new Date().toISOString().split('T')[0],
          description: `Dispatched Invoice ${newInvoice.invoiceNumber}`,
          invoiceId: newInvoice.id,
          createdBy: (req as any).user.email,
          businessId: 'b1'
        });
      }
    }
    
    saveDb(db);
    res.status(201).json(newInvoice);
  });

  // --- Database seeding/reset API for demo sandbox ---
  app.post('/api/demo/reset', authenticateUser, (req, res) => {
    createBackupSnapshot('Before resetting database to demo state');
    db = JSON.parse(JSON.stringify(initialDatabase));
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'Demo database reset successfully' });
  });

  app.post('/api/demo/clear', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner') {
      return res.status(403).json({ error: 'Only Owners can wipe all data' });
    }
    
    createBackupSnapshot('Before wiping all records');

    // Wipe everything except user credentials so login stays valid
    db.customers = [];
    db.suppliers = [];
    db.transactions = [];
    db.cashbook = [];
    db.inventory = [];
    db.invoices = [];
    
    saveDb(db);
    cleanOldBackups();
    res.json({ message: 'All demo and business records cleared successfully! You have a clean slate.' });
  });

  // --- Database Backups and Rollbacks API ---
  app.get('/api/backups', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner') {
      return res.status(403).json({ error: 'Only Owners can retrieve database backups list' });
    }
    
    try {
      const files = fs.readdirSync(BACKUPS_DIR).filter(f => f.endsWith('.json'));
      const backupsList = files.map(f => {
        try {
          const fileContent = fs.readFileSync(path.join(BACKUPS_DIR, f), 'utf-8');
          const parsed = JSON.parse(fileContent);
          return parsed.metadata;
        } catch (e) {
          return null;
        }
      }).filter(Boolean);
      
      // Sort descending by timestamp (newest first)
      backupsList.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      res.json(backupsList);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve backup checkpoints list' });
    }
  });

  app.post('/api/backups/create', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner') {
      return res.status(403).json({ error: 'Only Owners can manually create backup checkpoints' });
    }
    
    const { label } = req.body;
    const labelSanitized = (label || 'Manual User Checkpoint').slice(0, 100);
    const snapshot = createBackupSnapshot(labelSanitized);
    if (snapshot) {
      cleanOldBackups();
      res.status(201).json({ message: 'Database backup checkpoint created successfully', snapshot });
    } else {
      res.status(500).json({ error: 'Failed to create backup snapshot file' });
    }
  });

  app.post('/api/backups/restore/:id', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner') {
      return res.status(403).json({ error: 'Only Owners can restore older database backups' });
    }
    
    const { id } = req.params;
    const filepath = path.join(BACKUPS_DIR, `${id}.json`);
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'Backup checkpoint file not found' });
    }
    
    try {
      // Save safety snapshot of current state before overwrite
      createBackupSnapshot(`Auto-backup before restoring Checkpoint ID: ${id}`);
      
      const fileContent = fs.readFileSync(filepath, 'utf-8');
      const backupObj = JSON.parse(fileContent);
      
      db.customers = backupObj.db.customers || [];
      db.suppliers = backupObj.db.suppliers || [];
      db.transactions = backupObj.db.transactions || [];
      db.cashbook = backupObj.db.cashbook || [];
      db.inventory = backupObj.db.inventory || [];
      db.invoices = backupObj.db.invoices || [];
      
      saveDb(db);
      cleanOldBackups();
      res.json({ message: 'Success! Ledger database rolled back to: ' + backupObj.metadata.label });
    } catch (err) {
      res.status(500).json({ error: 'Failed to restore database from snapshot checkpoint' });
    }
  });

  app.post('/api/backups/upload', authenticateUser, (req, res) => {
    const role = (req as any).user.role;
    if (role !== 'Owner') {
      return res.status(403).json({ error: 'Only Owners can upload custom backup json files' });
    }
    
    const { backupData } = req.body;
    if (!backupData || !backupData.customers) {
      return res.status(400).json({ error: 'Invalid backup structure. Must contain standard ledger records.' });
    }
    
    try {
      createBackupSnapshot('Auto-backup before importing custom json file');
      
      db.customers = backupData.customers || [];
      db.suppliers = backupData.suppliers || [];
      db.transactions = backupData.transactions || [];
      db.cashbook = backupData.cashbook || [];
      db.inventory = backupData.inventory || [];
      db.invoices = backupData.invoices || [];
      
      saveDb(db);
      cleanOldBackups();
      res.json({ message: 'Success! Custom backup JSON file imported successfully.' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to import custom backup file structure' });
    }
  });

  // Serve static UI assets under production or use Vite in development mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DigiKhata fullstack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
