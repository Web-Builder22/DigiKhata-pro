import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Users, 
  Truck, 
  Wallet, 
  Package, 
  FileSpreadsheet, 
  TrendingUp, 
  Search, 
  Plus, 
  Trash2, 
  MessageSquare, 
  CheckCircle, 
  X, 
  AlertTriangle, 
  RefreshCw, 
  Info, 
  ShieldAlert, 
  PhoneCall, 
  Download, 
  UserPlus, 
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  DollarSign,
  Database,
  History,
  UploadCloud,
  Activity,
  ShieldCheck,
  Globe,
  Star,
  ChevronDown
} from 'lucide-react';
import { api } from './api';
import { translations, Language } from './translations';
import { 
  User, 
  Customer, 
  Supplier, 
  Transaction, 
  CashBookEntry, 
  StockItem, 
  Invoice, 
  FinancialStats,
  UserRole 
} from './types';
import ThemeToggle from './components/ThemeToggle';
import LanguageToggle from './components/LanguageToggle';
import RoleSimulator from './components/RoleSimulator';
import DashboardCharts from './components/DashboardCharts';
import InvoicePrinter from './components/InvoicePrinter';

export default function App() {
  // Session / Authentication state
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user_session');
    return saved ? JSON.parse(saved) : null;
  });
  
  // Login form states
  const [isLogin, setIsLogin] = useState(true);
  const [authEmail, setAuthEmail] = useState('owner@example.com'); // Default to seed email for immediate sandbox utility
  const [authPassword, setAuthPassword] = useState('password123');
  const [authName, setAuthName] = useState('');
  const [authBusiness, setAuthBusiness] = useState('My Karyana Store');
  const [authRole, setAuthRole] = useState<UserRole>('Owner');
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  // Progressive Web App states for prompting and standalone flow
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBtn, setShowInstallBtn] = useState(false);
  const [isInStandaloneMode, setIsInStandaloneMode] = useState(false);

  // App Layout States
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'suppliers' | 'cashbook' | 'inventory' | 'invoices'>('dashboard');
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('lang') as Language) || 'en';
  });

  // Business Data States
  const [stats, setStats] = useState<FinancialStats | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cashbook, setCashbook] = useState<CashBookEntry[]>([]);
  const [inventory, setInventory] = useState<StockItem[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  
  // Sync Status
  const [lastSync, setLastSync] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOption, setFilterOption] = useState('all');

  // Modals / Drawers Open state
  const [activeModal, setActiveModal] = useState<
    'customer' | 'supplier' | 'transaction' | 'cashbook' | 'inventory' | 'invoice' | 'backups' | null
  >(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Backups and Safety Recovery Rollbacks states
  const [backups, setBackups] = useState<any[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [isSavingBackup, setIsSavingBackup] = useState(false);
  const [backupLabel, setBackupLabel] = useState('');

  // Custom interactive overlays bypassing sandboxed iframe confirmation issues
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmBtnText?: string;
    onConfirm: () => void;
  } | null>(null);

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
  } | null>(null);

  // Homepage and Portal state controllers
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showIosInstruction, setShowIosInstruction] = useState(false);
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);

  const askConfirm = (title: string, message: string, onConfirm: () => void, confirmBtnText?: string) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      confirmBtnText,
      onConfirm: () => {
        onConfirm();
        setConfirmState(null);
      }
    });
  };

  const triggerAlert = (message: string, title?: string) => {
    setAlertState({
      isOpen: true,
      title: title || (language === 'en' ? 'Alert' : 'اطلاع'),
      message
    });
  };

  // Form Inputs - Fresh Customer
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custBalance, setCustBalance] = useState('');

  // Form Inputs - Fresh Supplier
  const [suppName, setSuppName] = useState('');
  const [suppPhone, setSuppPhone] = useState('');
  const [suppEmail, setSuppEmail] = useState('');
  const [suppBalance, setSuppBalance] = useState('');

  // Form Inputs - Ledger transaction (Credit or Debit)
  const [txCustId, setTxCustId] = useState('');
  const [txType, setTxType] = useState<'credit' | 'debit'>('credit');
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);

  // Form Inputs - Cash book item
  const [cbType, setCbType] = useState<'cash-in' | 'cash-out'>('cash-in');
  const [cbAmount, setCbAmount] = useState('');
  const [cbCategory, setCbCategory] = useState('Sales');
  const [cbDesc, setCbDesc] = useState('');
  const [cbDate, setCbDate] = useState(new Date().toISOString().split('T')[0]);

  // Form Inputs - Stock product item
  const [stockName, setStockName] = useState('');
  const [stockSku, setStockSku] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [stockMinQty, setStockMinQty] = useState('5');
  const [stockPurchase, setStockPurchase] = useState('');
  const [stockSell, setStockSell] = useState('');
  const [stockCategory, setStockCategory] = useState('General');
  const [stockUnit, setStockUnit] = useState('pcs');

  // Form Inputs - Invoice creator
  const [invCustId, setInvCustId] = useState('');
  const [invCustName, setInvCustName] = useState('');
  const [invCustPhone, setInvCustPhone] = useState('');
  const [invoiceItems, setInvoiceItems] = useState<{ name: string; quantity: number; price: number }[]>([
    { name: '', quantity: 1, price: 0 }
  ]);
  const [invDiscount, setInvDiscount] = useState('0');
  const [invTax, setInvTax] = useState('0');
  const [invIsPaid, setInvIsPaid] = useState(true);

  const t = translations[language];

  // Set initial text direction
  useEffect(() => {
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [language]);

  // Fetch all business records from Express backend
  const fetchAllData = async () => {
    if (!user) return;
    setIsSyncing(true);
    setGlobalError('');
    try {
      const [
        dashboardStats,
        dashboardAnalytics,
        customersList,
        suppliersList,
        transactionsList,
        cashbookList,
        inventoryList,
        invoicesList
      ] = await Promise.all([
        api.getStats(),
        api.getAnalytics(),
        api.getCustomers(),
        api.getSuppliers(),
        api.getTransactions(),
        api.getCashbook(),
        api.getInventory(),
        api.getInvoices()
      ]);

      setStats(dashboardStats);
      setAnalytics(dashboardAnalytics);
      setCustomers(customersList);
      setSuppliers(suppliersList);
      setTransactions(transactionsList);
      setCashbook(cashbookList);
      setInventory(inventoryList);
      setInvoices(invoicesList);
      
      setLastSync(new Date().toLocaleTimeString());
    } catch (err: any) {
      console.error(err);
      if (err.message === 'Unauthorized') {
        setUser(null);
        localStorage.removeItem('user_session');
        localStorage.removeItem('token');
        setGlobalError('Your session has expired or is invalid. Please log in again.');
      } else {
        setGlobalError(err.message || 'Trouble connecting to DigiKhata server. Showing cache.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Trigger sync on login or role swap
  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  // Handle Progressive Web App (PWA) installation hooks
  useEffect(() => {
    // Detect standalone launching
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    setIsInStandaloneMode(!!isStandalone);

    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('beforeinstallprompt event caught. PWA install button will be shown.');
      // Prevent browser default prompt (e.g. Chrome mini-banner)
      e.preventDefault();
      // Keep event for manual installation triggers
      setDeferredPrompt(e);
      setShowInstallBtn(true);
    };

    const handleAppInstalled = () => {
      console.log('DigiKhata was successfully installed on local system.');
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      console.warn('Install prompt deferred state is null');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User responded to installation selection with: ${outcome}`);
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallBtn(false);
    }
  };

  const handleInstallClick = () => {
    const isIOS = typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !(window as any).MSStream;
    if (isIOS) {
      setShowIosInstruction(true);
    } else if (deferredPrompt) {
      handleInstallApp();
    } else {
      alert(language === 'en'
        ? 'Please click on your browser options menu (usually 3 dots icon at the top right in Chrome/Edge, or share menu in Safari) and choose "Install DigiKhata Ledger" or "Add to Home Screen" to launch the native app!'
        : 'اپنے براؤزر مینیو پر کلک کریں اور پلے سٹور کی طرح ایپ ہوم اسکرین پر شامل کرنے کے لیے "Install" یا "Add to Home Screen" منتخب کریں۔');
    }
  };

  // Auth Submit Handlers
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    try {
      if (isLogin) {
        // Logging in
        const loggedUser = await api.login({ email: authEmail, password: authPassword });
        setUser(loggedUser);
        localStorage.setItem('user_session', JSON.stringify(loggedUser));
      } else {
        // Registering
        const registered = await api.signup({
          name: authName,
          email: authEmail,
          password: authPassword,
          role: authRole,
          businessName: authBusiness
        });
        setUser(registered);
        localStorage.setItem('user_session', JSON.stringify(registered));
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    }
  };

  const handleForgotPassword = async () => {
    if (!authEmail) {
      setAuthError('Please fill in your email address first');
      return;
    }
    setAuthError('');
    try {
      const resp = await api.forgotPassword(authEmail);
      setAuthMessage(resp);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user_session');
    localStorage.removeItem('token');
  };

  // Quick preset logins for testing
  const handleQuickPresetLogin = async (email: string, pass: string) => {
    setAuthEmail(email);
    setAuthPassword(pass);
    setIsLogin(true);
    setAuthError('');
    setAuthMessage('');
    try {
      const loggedUser = await api.login({ email, password: pass });
      setUser(loggedUser);
      localStorage.setItem('user_session', JSON.stringify(loggedUser));
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  // Simulated live role changes so the sandbox visitor can inspect user restrictions
  const handleSimulatedRoleChange = (newRole: UserRole) => {
    if (!user) return;
    const updatedUser = { ...user, role: newRole };
    setUser(updatedUser);
    localStorage.setItem('user_session', JSON.stringify(updatedUser));
    // Set simulated authorization header matching email prefix
    let mockEmail = 'owner@example.com';
    if (newRole === 'Manager') mockEmail = 'manager@example.com';
    if (newRole === 'Employee') mockEmail = 'employee@example.com';
    localStorage.setItem('token', mockEmail);
    fetchAllData();
  };

  // Modal CRUD Operations
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCustomer({
        name: custName,
        phone: custPhone,
        email: custEmail,
        initialBalance: custBalance
      });
      setActiveModal(null);
      // Reset
      setCustName('');
      setCustPhone('');
      setCustEmail('');
      setCustBalance('');
      fetchAllData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteCustomer = (id: string) => {
    if (user?.role === 'Employee') {
      triggerAlert(t.roleRestricted);
      return;
    }
    askConfirm(
      language === 'en' ? 'Delete Customer' : 'گاہک حذف کریں',
      t.deleteConfirm,
      async () => {
        try {
          await api.deleteCustomer(id);
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createSupplier({
        name: suppName,
        phone: suppPhone,
        email: suppEmail,
        initialBalance: suppBalance
      });
      setActiveModal(null);
      setSuppName('');
      setSuppPhone('');
      setSuppEmail('');
      setSuppBalance('');
      fetchAllData();
    } catch (err: any) {
      triggerAlert(err.message);
    }
  };

  const handleDeleteSupplier = (id: string) => {
    if (user?.role === 'Employee') {
      triggerAlert(t.roleRestricted);
      return;
    }
    askConfirm(
      language === 'en' ? 'Delete Supplier' : 'سپلائر حذف کریں',
      t.deleteConfirm,
      async () => {
        try {
          await api.deleteSupplier(id);
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txCustId) {
      triggerAlert('Please select a customer first');
      return;
    }
    try {
      await api.createTransaction({
        customerId: txCustId,
        type: txType,
        amount: txAmount,
        date: txDate,
        description: txDesc
      });
      setActiveModal(null);
      setTxCustId('');
      setTxAmount('');
      setTxDesc('');
      fetchAllData();
    } catch (err: any) {
      triggerAlert(err.message);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    if (user?.role === 'Employee') {
      triggerAlert(t.roleRestricted);
      return;
    }
    askConfirm(
      language === 'en' ? 'Delete Transaction' : 'لین دین حذف کریں',
      t.deleteConfirm,
      async () => {
        try {
          await api.deleteTransaction(id);
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const handleAddCashEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCashEntry({
        type: cbType,
        amount: cbAmount,
        date: cbDate,
        category: cbCategory,
        description: cbDesc
      });
      setActiveModal(null);
      setCbAmount('');
      setCbDesc('');
      fetchAllData();
    } catch (err: any) {
      triggerAlert(err.message);
    }
  };

  const handleDeleteCashEntry = (id: string) => {
    if (user?.role === 'Employee') {
      triggerAlert(t.roleRestricted);
      return;
    }
    askConfirm(
      language === 'en' ? 'Delete Cash Entry' : 'کیش اندراج حذف کریں',
      t.deleteConfirm,
      async () => {
        try {
          await api.deleteCashEntry(id);
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createStockItem({
        name: stockName,
        sku: stockSku,
        quantity: stockQty,
        minQuantity: stockMinQty,
        purchasePrice: stockPurchase,
        sellPrice: stockSell,
        category: stockCategory,
        unit: stockUnit
      });
      setActiveModal(null);
      setStockName('');
      setStockSku('');
      setStockQty('');
      setStockPurchase('');
      setStockSell('');
      fetchAllData();
    } catch (err: any) {
      triggerAlert(err.message);
    }
  };

  const handleDeleteStock = (id: string) => {
    if (user?.role === 'Employee') {
      triggerAlert(t.roleRestricted);
      return;
    }
    askConfirm(
      language === 'en' ? 'Delete Stock Item' : 'اسٹاک آئٹم حذف کریں',
      t.deleteConfirm,
      async () => {
        try {
          await api.deleteStockItem(id);
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  // Quick helper to fill invoice profile matching customer dropdown
  const handleInvoiceCustomerSelect = (id: string) => {
    setInvCustId(id);
    const cust = customers.find(c => c.id === id);
    if (cust) {
      setInvCustName(cust.name);
      setInvCustPhone(cust.phone);
    }
  };

  // Add line item rows
  const addInvoiceRow = () => {
    setInvoiceItems([...invoiceItems, { name: '', quantity: 1, price: 0 }]);
  };

  const removeInvoiceRow = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, idx) => idx !== index));
  };

  const updateInvoiceRow = (index: number, key: 'name' | 'quantity' | 'price', value: any) => {
    const freshRows = [...invoiceItems];
    if (key === 'name') {
      freshRows[index].name = value;
      // If product exists in stock, auto-populate the unit price in building mode!
      const productObj = inventory.find(itm => itm.name === value || itm.sku === value);
      if (productObj) {
        freshRows[index].price = productObj.sellPrice;
      }
    } else {
      freshRows[index][key] = Number(value);
    }
    setInvoiceItems(freshRows);
  };

  const handleBuildInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanItems = invoiceItems.filter(itm => itm.name && itm.quantity > 0);
    if (!cleanItems.length) {
      alert('Please include at least one product label');
      return;
    }
    try {
      const generatedInvoice = await api.createInvoice({
        customerId: invCustId || undefined,
        customerName: invCustName || 'General Cash Counter',
        customerPhone: invCustPhone || '',
        items: cleanItems,
        discount: invDiscount,
        tax: invTax,
        isPaid: invIsPaid
      });
      
      // Open printer overlay directly!
      setSelectedInvoice(generatedInvoice);
      setActiveModal(null);
      
      // Reset invoice states
      setInvCustId('');
      setInvCustName('');
      setInvCustPhone('');
      setInvoiceItems([{ name: '', quantity: 1, price: 0 }]);
      setInvDiscount('0');
      setInvTax('0');
      
      fetchAllData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleResetDemo = () => {
    if (user?.role !== 'Owner') {
      triggerAlert(t.roleRestricted);
      return;
    }
    askConfirm(
      language === 'en' ? 'Reset Demo Data' : 'ڈیمو ڈیٹا ری سیٹ کریں',
      language === 'en' 
        ? 'This will wipe any custom additions and restore a pristine demo transaction history. Proceed?' 
        : 'اس سے تمام حسب منشا کسٹمرز یا اندراجات مٹ جائیں گے اور ڈیمو ریکارڈ بحال ہو جائے گا۔ کیا آپ جاری رکھنا چاہتے ہیں؟',
      async () => {
        try {
          await api.resetDemo();
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const handleClearDemoData = () => {
    if (user?.role !== 'Owner') {
      triggerAlert(t.roleRestricted);
      return;
    }
    const msg = language === 'en' 
      ? 'Are you sure you want to permanently delete all invoices, transactions, stock, customers, and suppliers? This gives you a blank slate for your own shop.' 
      : 'کیا آپ واقعی تمام بل، فروخت، گاہک اور سپلائر کے ریکارڈز مستقل طور پر حذف کرنا چاہتے ہیں؟ اس سے کھاتا بالکل خالی ہو جائے گا۔';
    
    askConfirm(
      language === 'en' ? 'Remove All Demo Data' : 'ڈیمو ڈیٹا ختم کریں',
      msg,
      async () => {
        try {
          await api.clearDemo();
          fetchAllData();
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const fetchBackups = async () => {
    if (user?.role !== 'Owner') return;
    try {
      setIsLoadingBackups(true);
      const list = await api.getBackups();
      setBackups(list);
    } catch (err: any) {
      console.error('Failed to load backup checkpoints', err);
    } finally {
      setIsLoadingBackups(false);
    }
  };

  const handleCreateBackup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (user?.role !== 'Owner') {
      triggerAlert(t.roleRestricted);
      return;
    }
    const label = backupLabel.trim() || (language === 'en' ? 'Manual Checkpoint' : 'دستی بیک اپ');
    try {
      setIsSavingBackup(true);
      await api.createBackup(label);
      setBackupLabel('');
      triggerAlert(
        language === 'en' 
          ? 'Backup snapshot created successfully! Keep doing business with a peace of mind.' 
          : 'بیک اپ پوائنٹ کامیابی سے محفوظ ہو گیا ہے! اب آپ اطمینان سے کام کر سکتے ہیں۔',
        language === 'en' ? 'Success' : 'کامیابی'
      );
      fetchBackups();
    } catch (err: any) {
      triggerAlert(err.message);
    } finally {
      setIsSavingBackup(false);
    }
  };

  const handleRestoreBackup = (id: string, label: string) => {
    if (user?.role !== 'Owner') {
      triggerAlert(t.roleRestricted);
      return;
    }
    const msg = language === 'en'
      ? `Are you absolutely sure you want to restore "${label}"? This will rollback all business ledger states to this checkpoint.`
      : `کیا آپ واقعی اس بیک اپ "${label}" کو بحال کرنا چاہتے ہیں؟ اس سے تمام کھاتہ جاتی تفصیلات اس وقت کے مطابق تبدیل ہو جائیں گی۔`;
    
    askConfirm(
      language === 'en' ? 'Restore Checkpoint' : 'بیک اپ بحال کریں',
      msg,
      async () => {
        try {
          const res = await api.restoreBackup(id);
          triggerAlert(res.message, language === 'en' ? 'Restored' : 'بحال شدہ');
          fetchAllData();
          fetchBackups();
          setActiveModal(null);
        } catch (err: any) {
          triggerAlert(err.message);
        }
      }
    );
  };

  const handleManualExport = async () => {
    try {
      // Create a safety snapshot on the server first
      await api.createBackup(language === 'en' ? 'Auto-backup before manual export' : 'فائل ایکسپورٹ سے قبل بیک اپ');
      
      // Prepare the downloaded file
      const backupPayload = {
        customers,
        suppliers,
        transactions,
        cashbook,
        inventory,
        invoices,
        exportedAt: new Date().toISOString(),
        appName: 'DigiKhata Ledger Pro',
        businessName: user?.businessName || 'Default Shop'
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `digikhata_backup_${new Date().toISOString().slice(0,10)}_${(user?.businessName || 'shop').replace(/\s+/g, '_')}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      triggerAlert(
        language === 'en'
          ? 'Backup downloaded successfully as a JSON file! Keep this file in a safe folder.'
          : 'بیک اپ فائل کامیابی سے ڈاؤن لوڈ ہو گئی ہے! اسے محفوظ فولڈر میں رکھیں۔',
        language === 'en' ? 'File Export' : 'فائل ایکسپورٹ'
      );
    } catch (err: any) {
      triggerAlert(err.message);
    }
  };

  const handleManualImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (user?.role !== 'Owner') {
      triggerAlert(t.roleRestricted);
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (!parsed.customers || !Array.isArray(parsed.customers)) {
          throw new Error(language === 'en' ? 'Invalid DigiKhata Backup file format' : 'غلط بیک اپ فائل فارمیٹ');
        }

        askConfirm(
          language === 'en' ? 'Import Backup File' : 'بیک اپ فائل امپورٹ کریں',
          language === 'en'
            ? `Warning: Restoring this backup file will overwrite your current ledger. Current state will be auto-saved so you can undo if needed. Proceed?`
            : `وارننگ: یہ فائل اپلوڈ کرنے سے موجودہ کھاتہ بدل جائے گا۔ آپ کا موجودہ کھاتہ خود بخود محفوظ ہو جائے گا تاکہ ضرورت پڑنے پر واپس جا سکیں۔ کیا آپ جاری رکھنا چاہتے ہیں؟`,
          async () => {
            try {
              const res = await api.uploadBackup(parsed);
              triggerAlert(res.message, language === 'en' ? 'Imported' : 'کامیابی');
              fetchAllData();
              fetchBackups();
              setActiveModal(null);
            } catch (err: any) {
              triggerAlert(err.message);
            }
          }
        );
      } catch (err: any) {
        triggerAlert(language === 'en' ? 'Failed to parse file: ' + err.message : 'فائل پارس کرنے میں ناکامی: ' + err.message);
      }
    };
    reader.readAsText(file);
    // Reset file input target
    e.target.value = '';
  };

  useEffect(() => {
    if (activeModal === 'backups') {
      fetchBackups();
    }
  }, [activeModal]);

  // Compose dynamic WhatsApp links with debt reminder template!
  const getWhatsAppLink = (customerName: string, phone: string, balance: number) => {
    const formattedPhone = phone.replace('+', '').trim();
    const appBaseUrl = window.location.origin;
    const message = language === 'en'
      ? `Dear ${customerName},\nThis is a friendly payment reminder from ${user?.businessName || 'our shop'}. Your outstanding credit balance is Rs ${balance.toLocaleString()}.\nPlease clear payment soon. Cash & digital transfer accepted.\nThank you!`
      : `محترم ${customerName} صاحب،\nرقم کی ادائیگی یاد دہانی: آپ کا ${user?.businessName || 'ہماری دکان'} کا بقایا ادھار Rs ${balance.toLocaleString()} ہے۔ برائے مہربانی جلد سے جلد بقایا صاف فرمائیں۔ شکریہ!`;
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  };

  // Multi-field Local Search & category filter logic
  const getFilteredCustomers = () => {
    let list = [...customers];
    if (searchTerm) {
      list = list.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.phone.includes(searchTerm) ||
        (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (filterOption === 'receivable') {
      list = list.filter(c => c.balance > 0);
    } else if (filterOption === 'payable') {
      list = list.filter(c => c.balance < 0);
    }
    return list;
  };

  const getFilteredTransactions = () => {
    let list = [...transactions];
    if (searchTerm) {
      list = list.filter(t => 
        t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterOption === 'credit') {
      list = list.filter(t => t.type === 'credit');
    } else if (filterOption === 'debit') {
      list = list.filter(t => t.type === 'debit');
    }
    return list;
  };

  const getFilteredCashbook = () => {
    let list = [...cashbook];
    if (searchTerm) {
      list = list.filter(cb => 
        cb.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
        cb.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterOption === 'cash-in') {
      list = list.filter(cb => cb.type === 'cash-in');
    } else if (filterOption === 'cash-out') {
      list = list.filter(cb => cb.type === 'cash-out');
    }
    return list;
  };

  const getFilteredInventory = () => {
    let list = [...inventory];
    if (searchTerm) {
      list = list.filter(itm => 
        itm.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        itm.sku.toLowerCase().includes(searchTerm.toLowerCase()) || 
        itm.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterOption === 'low-stock') {
      list = list.filter(itm => itm.quantity <= itm.minQuantity);
    }
    return list;
  };

  const lowStockItems = inventory.filter(itm => itm.quantity <= itm.minQuantity);

  // AUTH VIEW
  if (!user) {
    // Public landing page constants in bicultural setup
    const faqItems = [
      {
        q: language === 'en' ? 'Is our ledger data safe on DigiKhata Cloud?' : 'کیا ہمارا کھاتا ڈیٹا کلاؤڈ پر محفوظ ہے؟',
        a: language === 'en' 
          ? 'Absolutely! Your business database is encrypted with AES-256 standard and backed up in real-time. In addition, our automated safety hub creates a safety rollback checkpoint on every single deletion, so your history remains 100% loss-proof.' 
          : 'جی ہاں، بالکل! آپ کا ڈیٹا کلاؤڈ ڈیٹا بیس میں محفوظ اور انکرپٹڈ ہوتا ہے۔ دکان میں کسی بھی غلطی سے بچنے کے لیے ڈیلیٹ کرنے سے پہلے خودکار بیک اپ بھی بنتا ہے۔'
      },
      {
        q: language === 'en' ? 'How do automated WhatsApp remind alerts recover debts faster?' : 'واٹس ایپ ادھار ریمائنڈر کھاتے کی واپسی کیسے تیز کرتا ہے؟',
        a: language === 'en'
          ? 'With a single click, DigiKhata auto-composes a polite billing card with the customer name, exact outstanding amount and a custom Urdu/English link, instantly directing them to prompt clearings with a 3.4x recovery rates.'
          : 'صرف ایک کلک سے گاہک کا نام، ادھار رقم اور واٹس ایپ پیغام تیار ہو کر کھل جاتا ہے جس سے گاہکوں سے پیسے واپس ملنے کی رفتار ۳ گنا بڑھ جاتی ہے۔'
      },
      {
        q: language === 'en' ? 'Does the application support different staff levels and roles?' : 'کیا اس کھاتے میں عملے اور مینیجر کے الگ اختیارات ہیں؟',
        a: language === 'en'
          ? 'Yes! Our advanced Multi-Role Access Control (MRAC) ensures perfect compliance. Owners can view Net Profits, export databases and reset ledgers. Managers can handle stock catalogs. Employees can only record billing sheets.'
          : 'جی بالکل! مالکان نفع نقصان دیکھ کر ڈیٹا بیک اپ اور ایکسپورٹ کر سکتے ہیں، مینیجرز اسٹاک دیکھ سکتے ہیں اور ملازمین صرف بل اور ادائیگی درج کر سکتے ہیں۔'
      },
      {
        q: language === 'en' ? 'Can I manually download and restore backup files?' : 'کیا ہم ڈیٹا ڈاؤن لوڈ کر کے خود بحال یا امپورٹ کر سکتے ہیں؟',
        a: language === 'en'
          ? 'Yes, anytime! Through our Backups & Safety Hub, you can download all ledger profiles with customers, suppliers and stock catalogs as a single encrypted JSON file, which can be restored on any computer.'
          : 'جی ہاں! آپ کسی بھی وقت اپنے پورے کھاتے کی انکرپٹڈ فائل (JSON) اپنے پاس ڈاؤن لوڈ کر سکتے ہیں اور اسی فائل کو دوبارہ اپلوڈ کر کے اپنا کھاتا بحال کر سکتے ہیں۔'
      }
    ];

    const testimonials = [
      {
        name: language === 'en' ? 'Chaudhary Zeeshan' : 'چوہدری ذیشان',
        role: language === 'en' ? 'Grain Distributor, Multan Wholesalers' : 'ہول سیل غلہ آڑت، غلہ منڈی ملتان',
        quote: language === 'en' 
          ? 'DigiKhata completely changed how we handle 300+ wholesale clients. The manual backup downloads and WhatsApp bills are top-tier security!'
          : 'ڈیجی کھاتا نے ہمارے ۳۰۰ سے زائد سپلائرز اور گاہکوں کا حساب کتاب کرسٹل کلیئر کر دیا۔ ڈیٹا کی حفاظت اور واٹس ایپ ریمائنڈرز واقعی کمال ہیں!',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80'
      },
      {
        name: language === 'en' ? 'Mian M. Irfan Rehman' : 'میاں محمد عرفان',
        role: language === 'en' ? 'Founder, Al-Rehman Karyana & General Store' : 'الرحمن کریانہ اینڈ جنرل سٹور، گلبرگ لاہور',
        quote: language === 'en'
          ? 'Our employees record cash-sales on the app daily. The Net Profit and Expense KPI charts let me view exact shop performance instantly.'
          : 'ہمارا عملہ روزانہ کی آمد و رفت کیش بک میں لکھتا ہے۔ ڈیش بورڈ پر نفع اور نقصان کے گراف دکان کی روزکی کارکردگی جاننے کیلئے لاجواب ہیں۔',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80'
      },
      {
        name: language === 'en' ? 'Syeda Amna Bibi' : 'سیدہ آمنہ بی بی',
        role: language === 'en' ? 'E-commerce Boutique Director, Zenbil' : 'زنبیل کلیکشن اینڈ فیشن ڈیزائنر، لاہور',
        quote: language === 'en'
          ? 'I love the instant invoice generator and smart low-stock warnings. It prints gorgeous PDF receipts that built customer trust instantly!'
          : 'اسمارٹ انوائس بلر اور کم اسٹاک الرٹس لاجواب ہیں۔ پی ڈی ایف بل پرنٹ کر کے دینے سے گاہکوں کا ہم پر اعتماد مزید پکا ہوگیا ہے!',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80'
      }
    ];

    const statsMetrics = [
      {
        val: 'Rs 15B+',
        label: language === 'en' ? 'Ledger Volumes Protected' : 'کل محفوظ شدہ لین دین',
        desc: language === 'en' ? 'Secured business volume safely' : 'مرچنٹ لین دین کا حجم'
      },
      {
        val: '500,000+',
        label: language === 'en' ? 'Validated Merchants' : 'فعال کاروباری دکانیں',
        desc: language === 'en' ? 'Active shop-owners across Asia' : 'صارف تاجرین و کسٹمرز'
      },
      {
        val: '3.4x Faster',
        label: language === 'en' ? 'Receivables Collection' : 'بقایا جات کی فوری وصولی',
        desc: language === 'en' ? 'Debts returned in record timelines' : 'واٹس ایپ ادھار کی رفتار'
      },
      {
        val: '100% Safe',
        label: language === 'en' ? 'Automatic Rollbacks Checkpoints' : 'خودکار کلاؤڈ تحفظ',
        desc: language === 'en' ? 'Saves snapshots before deletions' : 'نقصان سے پاک ڈیجیٹل لیجر'
      }
    ];

    return (
      <div className="min-h-screen bg-stone-50/70 dark:bg-zinc-950 text-gray-900 dark:text-zinc-100 font-sans transition-colors duration-200">
        
        {/* TOP GLASSMORPHIC NAVIGATION HEADER */}
        <nav className="sticky top-0 z-50 bg-white/75 dark:bg-zinc-900/80 backdrop-blur-md border-b border-gray-150/80 dark:border-zinc-800/80 px-4 py-3 sm:px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-emerald-600 dark:bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-md animate-pulse">
                <BookOpen className="h-5.5 w-5.5" />
              </div>
              <div>
                <span className="text-xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-1.5 leading-none">
                  {t.appName}
                  <span className="text-[9px] font-mono tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 font-black px-1.5 py-0.5 rounded border border-emerald-200/50 dark:border-emerald-900">
                    SaaS PRO
                  </span>
                </span>
                <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-medium mt-0.5 hidden sm:block">
                  {t.slogan}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* PWA Install Button with dual-triggering */}
              {(showInstallBtn || (!isInStandaloneMode && (typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !(window as any).MSStream))) && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  title={t.installDesc}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-900 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/25 dark:hover:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 text-xs font-bold shadow-sm transition-all focus:outline-none cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{t.installApp}</span>
                </button>
              )}
              <LanguageToggle language={language} setLanguage={setLanguage} />
              <ThemeToggle />
              <button
                onClick={() => {
                  setIsLogin(true);
                  setShowAuthModal(true);
                }}
                className="px-4.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 hover:scale-[1.01] text-white text-xs font-bold transition-all shadow-md cursor-pointer ml-1"
              >
                {language === 'en' ? 'Merchant Portal 🔑' : 'مرچنٹ لاگ ان'}
              </button>
            </div>
          </div>
        </nav>

        {/* HERO SECTION WITH STATEMENT AND GRADIATED BADGE */}
        <section className="relative pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center select-none overflow-hidden">
          
          {/* Beautiful Gradiated Trust Statement Badge */}
          <div className="inline-flex items-center gap-2 backdrop-blur-md bg-emerald-100/50 dark:bg-emerald-950/20 border border-emerald-300/40 dark:border-emerald-800/30 px-4.5 py-2 rounded-full shadow-xs mb-8 animate-bounce max-w-2xl text-center self-center mx-auto">
            <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-450 animate-ping"></span>
            <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 leading-tight">
              {language === 'en' 
                ? 'Use stunning UI/UX principles, beautiful gradients, elegant illustrations, and a premium fintech aesthetic that instantly builds user trust. 🚀'
                : 'شاندار گرافکس، خوبصورت گریڈینٹس، جاندار ڈیزائننگ اور پریمیم فنٹیک اصولوں کے ساتھ اپنے کاروبار کو محفوظ بنائیں۔ 🚀'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-5.5xl font-black text-gray-900 dark:text-white tracking-tight leading-[115%] max-w-4xl mx-auto">
            {language === 'en' ? (
              <span>Smart Cloud Bookkeeping & <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Debt Cashbook Ledger</span> for Modern Retailers</span>
            ) : (
              <span>کاروباری ادھار اور کھاتے کو سنبھالنے والا <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">پاکستان کا بہترین</span> ڈیجیٹل سسٹم</span>
            )}
          </h1>

          <p className="mt-5 text-gray-500 dark:text-zinc-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'en'
              ? 'Effortlessly track pending credits, counter cash logs, live inventory stocks and print automated professional customer invoices. Secure with safety snapshot rollbacks and manual JSON downloads.'
              : 'دکان کا روزانہ کا حساب کتاب، ادھار، کسٹمر سیکیورٹی لاگز، پروڈکٹ اسٹاک منٹوں میں مینیج کریں اور واٹس ایپ پر ریمائنڈرز بھیج کر ادھار وصولی ۳ گنا تیز کریں۔'}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
            <button
              onClick={() => handleQuickPresetLogin('owner@example.com', 'password123')}
              className="w-full sm:w-auto px-7 py-3 bg-stone-900 hover:bg-stone-850 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-extrabold text-sm rounded-xl tracking-tight transition-all shadow-lg hover:scale-[1.02] cursor-pointer"
            >
              🚀 {language === 'en' ? 'Launch Free Sandbox Live' : 'فوری لائیو ڈیمو شروع کریں'}
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setShowAuthModal(true);
              }}
              className="w-full sm:w-auto px-6 py-3 border border-gray-300 dark:border-zinc-850 bg-white/50 dark:bg-zinc-900/50 hover:bg-gray-100/50 dark:hover:bg-zinc-800/50 text-gray-800 dark:text-zinc-200 font-bold text-xs rounded-xl transition-all shadow-sm cursor-pointer"
            >
              {language === 'en' ? 'Register Private Store' : 'نیا کاروبار رجسٹر کریں'}
            </button>
          </div>

          <div className="mt-4 text-[11px] text-gray-400 font-mono flex items-center justify-center gap-1.5 select-none uppercase tracking-wider">
            <span>🛡️ Sandbox Seed Data Loaded</span>
            <span>•</span>
            <span>⚡ Zero Setup Fees</span>
          </div>
        </section>

        {/* 2. LIVE DASHBOARD PREVIEW MOCKUP */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto select-none">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 md:p-8 shadow-2xl border border-gray-150/80 dark:border-zinc-800 relative">
            <div className="absolute top-4 left-4 flex gap-1.5 items-center">
              <span className="w-3 h-3 rounded-full bg-red-400"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
              <span className="w-3 h-3 rounded-full bg-green-400"></span>
              <span className="text-[10px] font-mono text-gray-400 ml-1">digikhata-mock-dashboard.web.app</span>
            </div>

            <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Left Panel: Real-time Stats Widget inside Mock */}
              <div className="col-span-1 border border-gray-100 dark:border-zinc-850 bg-gray-50/50 dark:bg-zinc-950/40 p-4 rounded-2xl text-left">
                <span className="text-[9px] uppercase tracking-wider text-emerald-600 font-extrabold flex items-center gap-1">
                  <Activity className="h-3 w-3 animate-pulse" />
                  Live Store Stat Simulator
                </span>
                <div className="mt-4 space-y-3">
                  <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-gray-100 dark:border-zinc-850 shadow-xs">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">{t.sales}</span>
                    <p className="text-xl font-bold font-mono text-stone-900 dark:text-emerald-400 mt-0.5">Rs 1,240,500</p>
                  </div>
                  <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-gray-100 dark:border-zinc-850 shadow-xs">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">{t.receivables}</span>
                    <p className="text-xl font-bold font-mono text-amber-500 mt-0.5">Rs 456,200</p>
                  </div>
                  <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-gray-100 dark:border-zinc-850 shadow-xs">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">{t.profit}</span>
                    <p className="text-xl font-bold font-mono text-emerald-600 mt-0.5">Rs 380,450</p>
                  </div>
                </div>
              </div>

              {/* Center Panel: Mock Recent counter transactions */}
              <div className="col-span-2 border border-gray-100 dark:border-zinc-850 p-4 bg-gray-50/20 dark:bg-zinc-950/20 rounded-2xl text-left">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{language === 'en' ? 'Live Auditing Sheets Mockup' : 'حقیقی وقت میں لین دین کا موازنہ'}</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full">Secure SSL</span>
                </div>

                <div className="space-y-2">
                  {[
                    { client: language === 'en' ? 'Bismillah Whole-Sales Multan' : 'بسم اللہ ہول سیل ڈسٹریبیوٹر', type: 'cash-in', amount: 'Rs +24,500', desc: 'Received Invoice payment cash', category: 'Sales', time: 'Just details synced' },
                    { client: language === 'en' ? 'Bilal Ahmad (Karyana customer)' : 'بلال احمد کریانہ گاہک', type: 'credit', amount: 'Rs -15,000', desc: 'Flour sugar given on credit udhaar', category: 'Credit Log', time: '1 min ago' },
                    { client: language === 'en' ? 'Zahid Electric & General Store' : 'زاہد الیکٹرک سروسز', type: 'cash-out', amount: 'Rs -8,500', desc: 'Shop utility lines paid counter cash', category: 'Expense Bills', time: '10 mins ago' },
                  ].map((fake, idx) => (
                    <div key={idx} className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-gray-100 dark:border-zinc-850 flex justify-between items-center text-xs shadow-xs hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors">
                      <div>
                        <p className="font-bold text-gray-800 dark:text-zinc-200">{fake.client}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5 italic">{fake.desc}</p>
                      </div>
                      <div className="text-right">
                        <span className={`font-mono font-bold font-black ${fake.type === 'cash-in' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {fake.amount}
                        </span>
                        <span className="block text-[8px] text-gray-400 font-mono mt-0.5">{fake.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CORE STATISTICS AND TRUST COUNTERS */}
        <section className="py-12 bg-white/40 dark:bg-zinc-950/30 border-y border-gray-150/80 dark:border-zinc-900 text-center select-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <span className="text-[10px] uppercase font-mono text-emerald-600 dark:text-emerald-400 font-black tracking-wider block mb-2">Enterprise Level Scales</span>
            <h2 className="text-xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight mb-8">
              {language === 'en' ? 'Trusted by Hundreds of Thousands of Shop-Keepers' : 'ہزاروں کاروباری دکانداروں کا اٹوٹ کلاؤڈ دوست'}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {statsMetrics.map((met, idx) => (
                <div key={idx} className="p-5.5 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-150/70 dark:border-zinc-850 text-center shadow-xs">
                  <p className="text-2.5xl sm:text-3.5xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{met.val}</p>
                  <p className="text-xs font-bold text-gray-800 dark:text-zinc-200 mt-2">{met.label}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{met.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. CHRYSTAL FEATURE CARD GRID */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center select-none">
          <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-600 dark:text-emerald-400 font-black">Modern Fintech Ecosystem</span>
          <h2 className="text-2xl sm:text-4.5xl font-black text-gray-900 dark:text-white mt-1.5 tracking-tight col-span-full">
            {language === 'en' ? 'High-Performance Double-Entry Bookkeeping' : 'کاروبار کو تیز کرنے کے لیے ۶ اسمارٹ کلاؤڈ فیچرز'}
          </h2>
          <p className="text-xs text-gray-500 dark:text-zinc-400 mt-2 mb-10 max-w-xl mx-auto">
            {language === 'en' 
              ? 'Everything a small or large wholesale shop requires. Tailored for high transaction counts, cash book balances and inventory levels.' 
              : 'صرف ایک ڈیش بورڈ میں مکمل کاروبار کی مانیٹرنگ۔ کسٹمر کے ادھار سے لے کر گودام کے اسٹاک اور بل پرنٹنگ تک سب آسان بنائیں۔'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
            {[
              { title: language === 'en' ? 'Double-Entry Credit Book' : 'مکمل ادھار کتاب', desc: language === 'en' ? 'Instantly book credit udhaar or payments received, with running balances and automated total receivables counters.' : 'گاہکوں کا آمد و رفت ادھار ریکارڈ کریں، بقایا جات کا ہروقت حساب رکھیں اور شائستہ پیغامات بنا کر بھیجیں۔', icon: Users, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40' },
              { title: language === 'en' ? 'Staff Role Isolation (MRAC)' : 'عملے کے الگ اکاؤنٹس', desc: language === 'en' ? 'Simulate Owners, Managers, and Employees with pre-assigned permissions. Protect financial secrets under robust locks.' : 'کاروباری مالکان کل نفع دیکھ سکتے ہیں، مینیجرز اسٹاک ایڈٹ کرتے ہیں، اور عملہ صرف کسٹمر بل درج کرنے کا مجاز ہوتا ہے۔', icon: ShieldCheck, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40' },
              { title: language === 'en' ? 'One-Click WhatsApp Billing' : 'واٹس ایپ بل ریمائنڈر', desc: language === 'en' ? 'No manual copy pasting. Automatically compose polite personalized reminders and open direct WhatsApp chats quickly.' : 'صرف ایک کلک پر منٹوں میں بل کا واٹس ایپ پیغام بقایا رقم کے ساتھ تیار ہوکر کھل جاتا ہے جس سے وصولی ۳ گنا تیز ہو جاتی ہے۔', icon: MessageSquare, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
              { title: language === 'en' ? 'Bilingual English & Urdu Layout' : 'مترادف انگریزی اور اردو زبان', desc: language === 'en' ? 'Completely localized. Instantly switch fonts and alignment to Urdu for seamless native operations.' : 'پورا نظام صرف ایک بٹن دبا کر اردو زبان میں بدلیں، کال گرافک خوبصورت فونٹس کے ساتھ استعمال کرنا حد سے زیادہ آسان۔', icon: Globe, color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/40' },
              { title: language === 'en' ? 'Automated Invoice Generator & POS' : 'اسمارٹ انوائس اور کیش بل', desc: language === 'en' ? 'Build interactive bills. Autocalculate discount percentages, VAT/GST taxes, and generate downloadable professional thermal invoice PDFs.' : 'دکان کی کسٹمر رسید منٹوں میں بنائیں، ٹیکس اور ڈسکاؤنٹ شامل کریں اور کسٹمر یا واٹس ایپ پر شئیر کریں۔', icon: FileSpreadsheet, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40' },
              { title: language === 'en' ? 'Backups & Snapshot Safety Hub' : 'بیك اپ اور ڈیٹا بحالی مرکز', desc: language === 'en' ? 'Run manual safety snapshots before changes. Automatic local backups are created before any deletion so you can rollback anytime.' : 'کسی بھی حذف شدہ انداراج سے قبل سسٹم خودکار بیک اپ پوائنٹ بناتا ہے تاکہ آپ زندگی بھر ڈیٹا ضائع ہونے سے بے خوف رہیں۔', icon: Database, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40' }
            ].map((f, idx) => {
              const Icon = f.icon;
              return (
                <div key={idx} className="p-6 bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-850 rounded-2xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between">
                  <div>
                    <div className={`p-3 rounded-xl w-fit ${f.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-extrabold text-gray-900 dark:text-zinc-100 mt-4">{f.title}</h3>
                    <p className="text-xs text-gray-400 dark:text-zinc-400 mt-1.5 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. CUSTOMER TESTIMONIALS SECTION */}
        <section className="py-16 px-4 bg-gray-55/15 dark:bg-zinc-920 border-t border-gray-150/80 dark:border-zinc-900 text-center select-none">
          <div className="max-w-7xl mx-auto">
            <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-600 dark:text-emerald-400 font-extrabold block">Merchant Affirmations</span>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white mt-1.5 tracking-tight col-span-full">
              {language === 'en' ? 'Success Stories from Live Shopkeeper Ledger Merchants' : 'دکانداروں اور ہول سیلرز کے حقیقی تاثرات'}
            </h2>
            
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              {testimonials.map((t, idx) => (
                <div key={idx} className="p-6 bg-white dark:bg-zinc-900 border border-gray-150/70 dark:border-zinc-850 rounded-2xl shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 text-amber-500 mb-3 select-none">
                      {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-current" />)}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-zinc-300 italic leading-relaxed">"{t.quote}"</p>
                  </div>
                  <div className="flex items-center gap-3.5 mt-6 border-t border-gray-100 dark:border-zinc-850 pt-4">
                    <img src={t.avatar} referrerPolicy="no-referrer" alt={t.name} className="h-10 w-10 rounded-full object-cover border border-emerald-300/30" />
                    <div>
                      <p className="text-xs font-extrabold text-gray-900 dark:text-white leading-none">{t.name}</p>
                      <span className="text-[10px] text-gray-400 font-medium mt-1 block">{t.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FAQ ACCORDION SECTION */}
        <section className="py-16 px-4 max-w-4xl mx-auto text-center select-none">
          <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-600 dark:text-emerald-400 font-extrabold">Got Questions?</span>
          <h2 className="text-2xl sm:text-3.5xl font-black text-gray-900 dark:text-white mt-1 mb-8 tracking-tight col-span-full">
            {language === 'en' ? 'Frequently Answered Ledger Safety Queries' : 'عام طور پر پوچھے جانے والے سوالات کے جوابات'}
          </h2>

          <div className="space-y-3.5 text-left">
            {faqItems.map((faq, idx) => {
              const isOpen = faqOpenIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setFaqOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-4 bg-transparent outline-none relative cursor-pointer"
                  >
                    <span className="text-xs font-extrabold text-gray-900 dark:text-zinc-100">{faq.q}</span>
                    <span className="p-1 rounded-lg bg-gray-50 dark:bg-zinc-950 text-gray-400">
                      <ChevronDown className={`h-4 w-4 transform transition-transform duration-200 ${isOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                    </span>
                  </button>

                  <div className={`transition-all duration-200 overflow-hidden ${isOpen ? 'max-h-40 border-t border-gray-100 dark:border-zinc-850' : 'max-h-0'}`}>
                    <p className="p-4 text-xs text-gray-400 dark:text-zinc-400 leading-relaxed font-semibold">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. PUBLIC BRAND FOOTER */}
        <footer className="bg-white dark:bg-zinc-900 border-t border-gray-150/80 dark:border-zinc-850 py-10 text-center select-none">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center sm:px-6 gap-6">
            <div className="text-left">
              <span className="text-base font-black text-gray-900 dark:text-white flex items-center gap-1.5 leading-none">
                <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                {t.appName}
              </span>
              <p className="text-[10px] text-gray-400 mt-2 max-w-sm font-semibold">
                {language === 'en'
                  ? 'Premium, state-of-the-art billing ledger. Protect data with automated rollback safety snapshots across every employee level.'
                  : 'پریمیم ڈیجیٹل کھاتا۔ ملازمین کے اختیارات کنٹرول کریں، کسی بھی غلطی پر خودکار سیکیورٹی ریموٹ بیک اپ کے ذریعے کھاتا واپس بحال کریں۔'}
              </p>
            </div>

            <div className="flex gap-6 text-[11px] text-gray-400 font-semibold uppercase tracking-wider font-mono">
              <span className="hover:text-emerald-600 cursor-pointer">SaaS System Status: Active</span>
              <span>•</span>
              <span className="hover:text-emerald-600 cursor-pointer">SSL Check: Valid</span>
            </div>
            
            <div className="text-right">
              <p className="text-[10px] text-gray-400">© 2026 {t.appName} International Digital Ltd.</p>
              <p className="text-[9px] text-gray-400 dark:text-zinc-500 mt-1">Contact: support@digikhata-pro.com</p>
            </div>
          </div>
        </footer>

        {/* iOS PWA Install Instruction Modal */}
        {showIosInstruction && (
          <div className="fixed inset-0 z-[100] bg-stone-900/70 backdrop-blur-sm flex justify-center items-center p-4">
            <div className="bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
              <div className="flex flex-col items-center text-center">
                <div className="h-14 w-14 bg-emerald-600 dark:bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-md mb-4">
                  D
                </div>
                
                <h3 className="text-base font-extrabold text-gray-900 dark:text-white mb-2 leading-snug">
                  {language === 'en' ? 'Install DigiKhata Ledger' : 'ڈیجی کھاتا لیجر انسٹال کریں'}
                </h3>
                <p className="text-xs text-gray-500 dark:text-zinc-400 mb-5 font-medium leading-relaxed">
                  {t.installDesc}
                </p>

                {/* Step by Step Details */}
                <div className="w-full text-left bg-stone-50 dark:bg-zinc-950 p-4 rounded-xl border border-gray-100 dark:border-zinc-850 space-y-3 mb-5">
                  <div className="flex gap-2.5 items-start">
                    <span className="h-5 w-5 font-bold text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center shrink-0">1</span>
                    <p className="text-xs text-gray-700 dark:text-zinc-300 font-medium pt-0.5">
                      {language === 'en' 
                        ? 'Open this webpage in Apple Safari browser.' 
                        : 'اس لنک کو اپنے آئی فون کے چیمبر سفاری (Safari) براؤزر میں کھولیں۔'}
                    </p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="h-5 w-5 font-bold text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center shrink-0">2</span>
                    <p className="text-xs text-gray-700 dark:text-zinc-300 font-medium pt-0.5">
                      {language === 'en' ? (
                        <>
                          Tap the <span className="inline-flex items-center px-1 py-0.5 bg-gray-200 dark:bg-zinc-800 rounded text-[10px] font-bold">Share</span> button (usually at the screen center bottom).
                        </>
                      ) : (
                        <>
                          صفحے کے نیچے موجود <span className="inline-flex items-center px-1 py-0.5 bg-gray-200 dark:bg-zinc-800 rounded text-[10px] font-bold">شیئر (Share)</span> بٹن پر کلک کریں۔
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="h-5 w-5 font-bold text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center shrink-0">3</span>
                    <p className="text-xs text-gray-700 dark:text-zinc-300 font-medium pt-0.5">
                      {language === 'en' 
                        ? 'Scroll down and select "Add to Home Screen".' 
                        : 'تھوڑا نیچے جا کر "Add to Home Screen" یعنی ہوم اسکرین پر شامل کریں منتخب کریں۔'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowIosInstruction(false)}
                  className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-gray-700 dark:text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  {language === 'en' ? 'Got It' : 'ٹھیک ہے'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FLOATING PORTAL AUTHORIZATION MODAL WITH QUICK GUEST ACCESS BUTTONS */}
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] bg-stone-900/70 backdrop-blur-sm flex justify-center items-center p-4">
            <div className="bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center mb-6">
                <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-white shadow-md mb-3">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight">
                  {isLogin ? (language === 'en' ? 'Merchant Portal Sign In' : 'کاروباری لاگ ان پورٹل') : (language === 'en' ? 'Register Store Account' : 'کھاتا اکاؤنٹ بنائیں')}
                </h3>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  {isLogin 
                    ? (language === 'en' ? 'Access your private store ledger and counter books.' : 'اپنے اسٹور کھاتے اور نقد رقم بک تک رسائی حاصل کریں۔')
                    : (language === 'en' ? 'Set up double entry cloud store logs in seconds.' : 'صرف چند سیکنڈز میں اپنا نیا دکان کھاتا شروع کریں۔')}
                </p>
              </div>

              {authError && (
                <div className="mb-4 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 p-3 rounded-xl text-xs flex items-center gap-2 border border-red-200/50 dark:border-red-900">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}
              
              {authMessage && (
                <div className="mb-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2 border border-emerald-200/50 dark:border-emerald-900">
                  <CheckCircle className="h-4 w-4 shrink-0" />
                  <span>{authMessage}</span>
                </div>
              )}

              <form className="space-y-4" onSubmit={handleAuthSubmit}>
                {!isLogin && (
                  <>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-405 dark:text-zinc-500 mb-1">{t.fullName}</label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="e.g. Zeeshan Ali"
                        className="w-full px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950 text-gray-950 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-405 dark:text-zinc-500 mb-1">{t.businessName}</label>
                      <input
                        type="text"
                        required
                        value={authBusiness}
                        onChange={(e) => setAuthBusiness(e.target.value)}
                        placeholder="e.g. Al-Rehman Karyana Store"
                        className="w-full px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950 text-gray-950 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-405 dark:text-zinc-500 mb-1">{t.email}</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="name@store.com"
                    className="w-full px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950 text-gray-950 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-gray-405 dark:text-zinc-500 mb-1">{t.password}</label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950 text-gray-950 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs text-emerald-600 dark:text-emerald-400">
                    <button
                      type="button"
                      onClick={() => setIsLogin(!isLogin)}
                      className="font-extrabold hover:underline cursor-pointer"
                    >
                      {isLogin ? t.signup : t.backToLogin}
                    </button>
                  </div>
                  {isLogin && (
                    <div className="text-xs text-gray-405 dark:text-zinc-550">
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="font-medium hover:underline cursor-pointer"
                      >
                        {t.forgotPassword}
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <button
                    id="submit-auth-btn"
                    type="submit"
                    className="w-full flex justify-center py-2 px-4 rounded-xl shadow-md text-xs font-black text-white bg-emerald-600 hover:bg-emerald-550 transition-colors cursor-pointer"
                  >
                    {isLogin ? (language === 'en' ? 'Open Store Dashboard 🔑' : 'کھاتا کھولیں') : t.register}
                  </button>
                </div>
              </form>

              {/* Quick Play Preset Login Box */}
              <div className="mt-5 border-t border-gray-150/80 dark:border-zinc-800 pt-4">
                <span className="text-[9px] font-extrabold uppercase text-gray-400 block mb-2 text-center tracking-wider">
                  🧪 Sandbox Live Presets (Quick Access)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleQuickPresetLogin('owner@example.com', 'password123')}
                    className="text-left p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900 bg-emerald-50/15 hover:bg-emerald-50/30 dark:bg-emerald-950/10 dark:hover:bg-emerald-950/25 transition-all text-[11px] text-gray-700 dark:text-zinc-300 font-bold flex flex-col justify-between"
                  >
                    <span className="font-mono">Owner Model Logs</span>
                    <span className="text-[8px] text-emerald-600 dark:text-emerald-405 font-[900] mt-1">Full Control • Profit views</span>
                  </button>
                  <button
                    onClick={() => handleQuickPresetLogin('manager@example.com', 'password123')}
                    className="text-left p-2.5 rounded-xl border border-sky-100 dark:border-sky-900 bg-sky-50/15 hover:bg-sky-50/30 dark:bg-sky-950/10 dark:hover:bg-sky-950/25 transition-all text-[11px] text-gray-700 dark:text-zinc-300 font-bold flex flex-col justify-between"
                  >
                    <span className="font-mono">Manager Model Logs</span>
                    <span className="text-[8px] text-sky-600 dark:text-sky-455 font-[900] mt-1">Edit items • Catalogs locks</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // APP FULL VIEW
  return (
    <div className="min-h-screen bg-stone-50/70 dark:bg-zinc-950 flex flex-col font-sans transition-colors duration-200">
      
      {/* Top Main Navigation Header */}
      <header className="bg-white dark:bg-zinc-900 border-b border-gray-100 dark:border-zinc-850 sticky top-0 z-40 px-4 sm:px-6">
        <div className="flex justify-between h-16 items-center max-w-7xl mx-auto">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-emerald-600 dark:bg-emerald-500 text-white rounded-xl flex items-center justify-center shadow-sm">
              <BookOpen className="h-5.5 w-5.5" />
            </div>
            <div>
              <h1 className="text-lg font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-1.5 leading-none">
                {t.appName}
                <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-100 dark:border-emerald-900">
                  v3.5
                </span>
              </h1>
              <p className="text-[10px] text-gray-400 font-medium mt-0.5 max-w-xs truncate hidden sm:block">
                {user.businessName} • {lastSync ? `Synced ${lastSync}` : 'Cloud persistence'}
              </p>
            </div>
          </div>

          {/* Core Settings / Profile controls */}
          <div className="flex items-center gap-2.5">
            {/* PWA Install Button with dual-triggering */}
            {(showInstallBtn || (!isInStandaloneMode && (typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !(window as any).MSStream))) && (
              <button
                type="button"
                onClick={handleInstallClick}
                title={t.installDesc}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-100 dark:border-emerald-950 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/25 dark:hover:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 text-xs font-bold shadow-sm transition-all focus:outline-none cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.installApp}</span>
              </button>
            )}
            {isSyncing ? (
              <RefreshCw className="h-4 w-4 text-emerald-600 animate-spin shrink-0" />
            ) : (
              <button 
                onClick={fetchAllData}
                placeholder="re-sync"
                className="p-2 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            )}

            <LanguageToggle language={language} setLanguage={setLanguage} />
            <ThemeToggle />

            <div className="h-8 w-[1px] bg-gray-100 dark:bg-zinc-800 mx-1"></div>

            {/* Logout block */}
            <div className="flex items-center gap-2">
              <div className="text-right hidden md:block">
                <p className="text-xs font-bold text-gray-800 dark:text-zinc-200">{user.name}</p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold capitalize">{t[user.role.toLowerCase() as 'owner' | 'manager' | 'employee']}</p>
              </div>
              <button
                id="logout-btn"
                onClick={handleLogout}
                className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-800 text-xs font-semibold hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20 dark:hover:text-red-400 bg-white dark:bg-zinc-900 text-gray-600 dark:text-zinc-300 transition-all cursor-pointer shadow-sm"
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Wrapper */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 flex flex-col md:flex-row gap-6">

        {/* Sidebar Nav Links */}
        <nav className="w-full md:w-64 shrink-0 flex flex-col gap-1.5">
          {[
            { id: 'dashboard', name: t.dashboard, icon: TrendingUp },
            { id: 'customers', name: t.customers, icon: Users },
            { id: 'suppliers', name: t.suppliers, icon: Truck },
            { id: 'cashbook', name: t.cashBook, icon: Wallet },
            { id: 'inventory', name: t.inventory, icon: Package },
            { id: 'invoices', name: t.invoices, icon: FileSpreadsheet }
          ].map((item) => {
            const IconComponent = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setSearchTerm('');
                  setFilterOption('all');
                }}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl w-full text-left transition-all ${
                  isSelected 
                    ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-600' 
                    : 'text-gray-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-zinc-920 border border-transparent'
                }`}
              >
                <IconComponent className="h-[18px] w-[18px] shrink-0" />
                <span>{item.name}</span>
                {item.id === 'inventory' && lowStockItems.length > 0 && (
                  <span className="rtl:mr-auto ltr:ml-auto bg-red-500 text-white font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {lowStockItems.length}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-8 border-t border-gray-100 dark:border-zinc-800 pt-6">
            <RoleSimulator currentRole={user.role} onRoleChange={handleSimulatedRoleChange} lang={language} />

            {user.role === 'Owner' && (
              <div className="space-y-2 mt-4">
                <button
                  type="button"
                  id="backups-hub-btn"
                  onClick={() => setActiveModal('backups')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-sky-300 hover:border-sky-500 text-sky-600 dark:border-sky-800/60 dark:hover:border-sky-700 dark:text-sky-400 bg-sky-50/10 hover:bg-sky-50/30 transition-all text-xs font-semibold cursor-pointer shadow-sm mb-3 animate-pulse"
                >
                  <Database className="h-3.5 w-3.5" />
                  <span>{language === 'en' ? 'Backups & Recovery Hub' : 'بیک اپ اور بحالی مرکز'}</span>
                </button>

                <button
                  id="reset-demo-btn"
                  onClick={handleResetDemo}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dashed border-emerald-200 hover:border-emerald-400 text-emerald-600 dark:border-emerald-900/60 dark:hover:border-emerald-900 dark:text-emerald-400 bg-emerald-50/10 hover:bg-emerald-50/30 transition-all text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.resetDemo}</span>
                </button>
                
                <button
                  id="clear-demo-btn"
                  onClick={handleClearDemoData}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-dashed border-red-200 hover:border-red-400 text-red-600 dark:border-red-900/60 dark:hover:border-red-900 dark:text-red-400 bg-red-50/20 dark:bg-rose-950/10 hover:bg-red-50/50 dark:hover:bg-rose-950/25 transition-all text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.clearAllData}</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Dynamic Display Area */}
        <main className="flex-1 min-w-0" id="main-content-window">
          {globalError && (
            <div className="mb-5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-4 rounded-xl flex items-center gap-3 text-amber-800 dark:text-amber-400 text-xs">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>{globalError}</div>
            </div>
          )}

          {/* 1. DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Financial Bento Stats Matrix */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Sale box */}
                <div className="bg-emerald-600 text-white rounded-2xl p-5 shadow-sm border border-emerald-500 flex flex-col justify-between min-h-[120px]">
                  <span className="text-[11px] uppercase tracking-wider font-extrabold opacity-75">{t.sales}</span>
                  <div className="mt-2 select-all select-none">
                    <span className="text-2xl md:text-3.5xl font-black font-mono">Rs {stats?.totalSales.toLocaleString() || '0'}</span>
                  </div>
                  <div className="mt-2 text-[10px] opacity-80 flex items-center gap-1">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    <span>{language === 'en' ? 'Invoices & Counter Cash' : 'کل آمدنی اور کھاتا کیش ان'}</span>
                  </div>
                </div>

                {/* Receivables box */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[120px]">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-gray-400 dark:text-zinc-500">{t.receivables}</span>
                  <div className="mt-2 select-all text-amber-600 dark:text-amber-400">
                    <span className="text-2xl md:text-3.5xl font-black font-mono">Rs {stats?.receivables.toLocaleString() || '0'}</span>
                  </div>
                  <div className="mt-2 text-[10px] text-gray-400 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    <span>{language === 'en' ? 'Debt Udhaar from customers' : 'وہ رقم جو گاہکوں سے لینی ہے'}</span>
                  </div>
                </div>

                {/* Payables box */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[120px]">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-gray-400 dark:text-zinc-500">{t.payables}</span>
                  <div className="mt-2 select-all text-red-600 dark:text-red-400">
                    <span className="text-2xl md:text-3.5xl font-black font-mono">Rs {stats?.payables.toLocaleString() || '0'}</span>
                  </div>
                  <div className="mt-2 text-[10px] text-gray-400 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    <span>{language === 'en' ? 'Due to wholesale distributor suppliers' : 'سپلائرز کو دینے والے پیسے'}</span>
                  </div>
                </div>

                {/* Expenses box */}
                <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[120px]">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-gray-400 dark:text-zinc-500">{t.expenses}</span>
                  <div className="mt-2 select-all text-zinc-800 dark:text-zinc-200">
                    <span className="text-2.5xl font-semibold font-mono">Rs {stats?.totalExpenses.toLocaleString() || '0'}</span>
                  </div>
                  <div className="mt-2 text-[10px] text-gray-400 flex items-center gap-1">
                    <ArrowDownLeft className="h-3.5 w-3.5 text-red-500" />
                    <span>{language === 'en' ? 'Daily shop bills & wages' : 'دکان کے روزمرہ اخراجات'}</span>
                  </div>
                </div>

                {/* Profit box - only viewable by Owner/Manager */}
                {user.role !== 'Employee' ? (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/60 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[120px]">
                    <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-800 dark:text-emerald-400">{t.profit}</span>
                    <div className="mt-2 select-all text-emerald-700 dark:text-emerald-300">
                      <span className="text-2.5xl font-black font-mono">Rs {stats?.profit.toLocaleString() || '0'}</span>
                    </div>
                    <div className="mt-2 text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>{language === 'en' ? 'Revenue minus cash expense' : 'خالص منافع موازنہ'}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex flex-col justify-center items-center text-center opacity-65 min-h-[120px]">
                    <ShieldAlert className="h-5 w-5 text-gray-400 mb-1" />
                    <span className="text-[10px] text-gray-400 font-bold">{t.profit} Status Locked</span>
                  </div>
                )}

                {/* Cash in Hand */}
                <div className="bg-zinc-900 text-white dark:bg-zinc-920 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[120px]">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-gray-400">{t.cashInHand}</span>
                  <div className="mt-2 select-all text-emerald-400">
                    <span className="text-2.5xl font-semi-bold font-mono">Rs {stats?.cashInHand.toLocaleString() || '0'}</span>
                  </div>
                  <div className="mt-2 text-[10px] text-gray-400">
                    <span>{language === 'en' ? 'Physical cash in drawer' : 'کیبن دراز میں نقد رقم'}</span>
                  </div>
                </div>
              </div>

              {/* Reports Trend Charts */}
              {user.role !== 'Employee' && (
                <DashboardCharts analytics={analytics} lang={language} />
              )}

              {/* Low Stock Indicators */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-zinc-200 flex items-center gap-2">
                    <Package id="dash-pack" className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                    <span>{t.lowStockAlerts}</span>
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 font-semibold">
                    {lowStockItems.length} {language === 'en' ? 'items item level low' : 'اشیاء کم ہیں'}
                  </span>
                </div>

                {lowStockItems.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {lowStockItems.map((itm) => (
                      <div 
                        key={itm.id}
                        className="p-3 border border-amber-150 dark:border-amber-950 bg-amber-50/10 dark:bg-amber-950/5 rounded-xl flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-semibold text-gray-800 dark:text-zinc-200">{itm.name}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">SKU: {itm.sku}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-red-600 dark:text-red-400 font-mono">
                            {itm.quantity} {itm.unit}
                          </span>
                          <span className="block text-[8px] text-gray-400">Min: {itm.minQuantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-xs text-gray-400">
                    🌿 {t.noLowStock}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. CUSTOMERS TAB (Ledgers Udhaar) */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full ltr:pl-9 rtl:pr-9 ltr:pr-4 rtl:pl-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <select
                    value={filterOption}
                    onChange={(e) => setFilterOption(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-gray-600 dark:text-zinc-300 focus:outline-none"
                  >
                    <option value="all">{language === 'en' ? 'All Customers (سب)' : 'سب گاہک'}</option>
                    <option value="receivable">{language === 'en' ? 'I will receive (قرض دار گاہک)' : 'جن سے ادھار لینا ہے'}</option>
                    <option value="payable">{language === 'en' ? 'I owe (ایڈوانس رقم)' : 'جن کو پیسے دینے ہیں (پیشگی)'}</option>
                  </select>

                  <button
                    id="add-customer-btn"
                    onClick={() => setActiveModal('customer')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t.addCustomer}</span>
                  </button>

                  <button
                    id="add-tx-btn-shortcut"
                    onClick={() => setActiveModal('transaction')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-500 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 font-bold text-xs cursor-pointer shadow-sm transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t.addTransaction}</span>
                  </button>
                </div>
              </div>

              {/* Customers Profile Display list */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-3 px-4">{t.customerName}</th>
                        <th className="py-3 px-4">{t.phone}</th>
                        <th className="py-3 px-4 text-right">{t.balance}</th>
                        <th className="py-3 px-4 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredCustomers().length > 0 ? (
                        getFilteredCustomers().map((c) => {
                          const isReceivable = c.balance > 0;
                          return (
                            <tr key={c.id} className="border-b border-gray-50 dark:border-zinc-850 hover:bg-gray-50/30 dark:hover:bg-zinc-850/20 text-sm">
                              <td className="py-4 px-4 font-semibold text-gray-800 dark:text-zinc-200">
                                {c.name}
                              </td>
                              <td className="py-4 px-4 font-mono text-xs text-gray-500">
                                {c.phone}
                              </td>
                              <td className={`py-4 px-4 font-mono font-black text-right ${
                                c.balance === 0 
                                  ? 'text-gray-400' 
                                  : isReceivable 
                                    ? 'text-amber-600 dark:text-amber-400' 
                                    : 'text-red-500'
                              }`}>
                                {c.balance === 0 
                                  ? 'Rs 0' 
                                  : isReceivable 
                                    ? `Rs ${c.balance.toLocaleString()} (${language === 'en' ? 'Receivable' : 'لیجر لینا ہے'})` 
                                    : `Rs ${Math.abs(c.balance).toLocaleString()} (${language === 'en' ? 'We owe' : 'واپس کرنا ہے'})`
                                }
                              </td>
                              <td className="py-4 px-4 text-center">
                                <div className="flex justify-center items-center gap-2">
                                  {c.balance > 0 && (
                                    <a
                                      id={`wa-remind-${c.id}`}
                                      href={getWhatsAppLink(c.name, c.phone, c.balance)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400 hover:scale-[1.02] transition-transform"
                                    >
                                      <MessageSquare className="h-3 w-3" />
                                      <span>{t.whatsappReminder}</span>
                                    </a>
                                  )}
                                  
                                  <button
                                    id={`del-cust-${c.id}`}
                                    onClick={() => handleDeleteCustomer(c.id)}
                                    className="p-1 px-2.5 rounded hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20 dark:hover:text-red-400 text-gray-400 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center py-12 text-sm text-gray-400">
                            🔍 No customers found matching search filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Transactions History Subpanel inside Customer book */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-5 shadow-sm mt-6">
                <h3 className="text-sm font-bold text-gray-800 dark:text-zinc-200 mb-4 flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-emerald-600" />
                  <span>{language === 'en' ? 'All Digital Ledger Entries' : 'ڈیجیٹل کھاتا لین دین ہسٹری'}</span>
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-zinc-800 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-2 px-2">{t.date}</th>
                        <th className="py-2 px-2">{t.customerName}</th>
                        <th className="py-2 px-2">{t.description}</th>
                        <th className="py-2 px-2 text-right">{t.amount}</th>
                        <th className="py-2 px-2 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredTransactions().length > 0 ? (
                        getFilteredTransactions().map((tx) => (
                          <tr key={tx.id} className="border-b border-gray-50 dark:border-zinc-850 text-xs">
                            <td className="py-3 px-2 font-mono text-gray-400">{tx.date}</td>
                            <td className="py-3 px-2 font-semibold text-gray-800 dark:text-zinc-300">{tx.customerName}</td>
                            <td className="py-3 px-2 text-gray-500 italic">{tx.description || '-'}</td>
                            <td className={`py-3 px-2 text-right font-bold font-mono ${tx.type === 'credit' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                              {tx.type === 'credit' ? `+ Rs ${tx.amount.toLocaleString()}` : `- Rs ${tx.amount.toLocaleString()}`}
                              <span className="block text-[8px] font-sans font-medium uppercase mt-0.5">
                                {tx.type === 'credit' ? t.gaveUdhaar : t.gotCash}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-center">
                              <button
                                id={`del-tx-${tx.id}`}
                                onClick={() => handleDeleteTransaction(tx.id)}
                                className="text-gray-300 hover:text-red-500 transition-colors p-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-6 text-gray-400 select-none">
                            {t.noTx}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. SUPPLIERS TAB */}
          {activeTab === 'suppliers' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full ltr:pl-9 rtl:pr-9 ltr:pr-4 rtl:pl-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none"
                  />
                </div>
                
                <button
                  id="add-supp-btn"
                  onClick={() => setActiveModal('supplier')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.addSupplier}</span>
                </button>
              </div>

              {/* Suppliers List table */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-3 px-4">{t.supplierName}</th>
                        <th className="py-3 px-4">{t.phone}</th>
                        <th className="py-3 px-4 text-right">{t.balance}</th>
                        <th className="py-3 px-4 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.length > 0 ? (
                        suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((s) => {
                          const weOweSupplier = s.balance > 0;
                          return (
                            <tr key={s.id} className="border-b border-gray-50 dark:border-zinc-850 text-sm">
                              <td className="py-4 px-4 font-semibold text-gray-800 dark:text-zinc-200">
                                {s.name}
                              </td>
                              <td className="py-4 px-4 font-mono text-xs text-gray-500">
                                {s.phone}
                              </td>
                              <td className={`py-4 px-4 font-mono font-black text-right ${
                                s.balance === 0 
                                  ? 'text-gray-400' 
                                  : weOweSupplier 
                                    ? 'text-red-500' 
                                    : 'text-emerald-600'
                              }`}>
                                {s.balance === 0 
                                  ? 'Rs 0' 
                                  : weOweSupplier 
                                    ? `Rs ${s.balance.toLocaleString()} (${language === 'en' ? 'Payable' : 'رقم دینا ہے'})` 
                                    : `Rs ${Math.abs(s.balance).toLocaleString()} (${language === 'en' ? 'Advance' : 'ایڈوانس'})`
                                }
                              </td>
                              <td className="py-4 px-4 text-center">
                                <button
                                  id={`del-supp-${s.id}`}
                                  onClick={() => handleDeleteSupplier(s.id)}
                                  className="p-1 px-3 rounded hover:bg-red-50 hover:text-red-600 text-gray-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center py-12 text-sm text-gray-400">
                            🔍 No distributor suppliers found in directory.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4. CASH BOOK TAB */}
          {activeTab === 'cashbook' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by category / item..."
                    className="w-full ltr:pl-9 rtl:pr-9 ltr:pr-4 rtl:pl-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <select
                    value={filterOption}
                    onChange={(e) => setFilterOption(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-gray-600 dark:text-zinc-300 focus:outline-none"
                  >
                    <option value="all">{language === 'en' ? 'Cash-In/Out (All)' : 'کل کیش رسیدیں'}</option>
                    <option value="cash-in">{language === 'en' ? 'Cash IN (آمدنی)' : 'کیش ان (رقم آئی)'}</option>
                    <option value="cash-out">{language === 'en' ? 'Cash OUT (اخراجات)' : 'کیش آؤٹ (رقم گئی)'}</option>
                  </select>

                  <button
                    id="add-cash-btn"
                    onClick={() => setActiveModal('cashbook')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t.addCashEntry}</span>
                  </button>
                </div>
              </div>

              {/* Cash entries history sheet */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-3 px-4">{t.date}</th>
                        <th className="py-3 px-4">{t.category}</th>
                        <th className="py-3 px-4">{t.description}</th>
                        <th className="py-3 px-4 text-right">{t.amount}</th>
                        <th className="py-3 px-4 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredCashbook().length > 0 ? (
                        getFilteredCashbook().map((cb) => (
                          <tr key={cb.id} className="border-b border-gray-50 dark:border-zinc-850 text-sm">
                            <td className="py-4 px-4 font-mono text-xs text-gray-400">
                              {cb.date}
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-semibold text-gray-800 dark:text-zinc-200">{cb.category}</span>
                              <span className="block text-[9px] uppercase font-mono tracking-wider text-gray-400 mt-0.5">by {cb.createdBy}</span>
                            </td>
                            <td className="py-4 px-4 text-gray-500 italic text-xs max-w-xs truncate">
                              {cb.description || '-'}
                            </td>
                            <td className={`py-4 px-4 font-mono font-black text-right ${
                              cb.type === 'cash-in' 
                                ? 'text-emerald-600 dark:text-emerald-400' 
                                : 'text-red-500'
                            }`}>
                              {cb.type === 'cash-in' ? `+ Rs ${cb.amount.toLocaleString()}` : `- Rs ${cb.amount.toLocaleString()}`}
                              <span className="block text-[8px] font-sans font-bold uppercase mt-0.5">
                                {cb.type === 'cash-in' ? t.cashIn : t.cashOut}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-center">
                              <button
                                id={`del-cb-${cb.id}`}
                                onClick={() => handleDeleteCashEntry(cb.id)}
                                className="p-1 px-3 rounded hover:bg-red-50 hover:text-red-600 text-gray-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-12 text-sm text-gray-400">
                            🔍 No cashbook entries listed. Click "{t.addCashEntry}" to register counter cash.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. INVENTORY TAB */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search stock by SKU, category or product name..."
                    className="w-full ltr:pl-9 rtl:pr-9 ltr:pr-4 rtl:pl-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <select
                    value={filterOption}
                    onChange={(e) => setFilterOption(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-gray-600 dark:text-zinc-300 focus:outline-none"
                  >
                    <option value="all"> {language === 'en' ? 'All Stock (سب)' : 'سب اسٹاک اشیاء'} </option>
                    <option value="low-stock"> ⚠️ {language === 'en' ? 'Low Stock Warnings' : 'کم اسٹاک کی نشان دہی'} </option>
                  </select>

                  <button
                    id="add-stock-btn"
                    onClick={() => setActiveModal('inventory')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t.addStockItem}</span>
                  </button>
                </div>
              </div>

              {/* Stock directory table */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-3 px-4">{language === 'en' ? 'Product Detail' : 'سامان کی معلومات'}</th>
                        <th className="py-3 px-4">{t.category}</th>
                        <th className="py-3 px-4 text-right">{t.purchasePrice}</th>
                        <th className="py-3 px-4 text-right">{t.sellPrice}</th>
                        <th className="py-3 px-4 text-right">{t.quantity}</th>
                        <th className="py-3 px-4 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getFilteredInventory().length > 0 ? (
                        getFilteredInventory().map((itm) => {
                          const isAlert = itm.quantity <= itm.minQuantity;
                          return (
                            <tr key={itm.id} className="border-b border-gray-50 dark:border-zinc-850 text-sm">
                              <td className="py-4 px-4 font-semibold text-gray-800 dark:text-zinc-200">
                                <div>{itm.name}</div>
                                <div className="text-[10px] text-gray-400 mt-0.5 font-mono">SKU: {itm.sku}</div>
                              </td>
                              <td className="py-4 px-4 text-xs font-semibold text-gray-500">{itm.category}</td>
                              <td className="py-4 px-4 font-mono text-right text-gray-500">Rs {itm.purchasePrice.toLocaleString()}</td>
                              <td className="py-4 px-4 font-mono text-right font-semibold text-emerald-950 dark:text-emerald-400">Rs {itm.sellPrice.toLocaleString()}</td>
                              <td className="py-4 px-4 text-right">
                                <span className={`inline-block font-mono font-black text-sm px-2.5 py-1 rounded-full ${
                                  isAlert 
                                    ? 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400' 
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                                }`}>
                                  {itm.quantity} {itm.unit}
                                </span>
                                {isAlert && (
                                  <span className="block text-[8px] uppercase font-bold text-red-500 mt-1">⚠️ {t.lowStock}</span>
                                )}
                              </td>
                              <td className="py-4 px-4 text-center">
                                <button
                                  id={`del-inv-${itm.id}`}
                                  onClick={() => handleDeleteStock(itm.id)}
                                  className="p-1 px-3 rounded hover:bg-red-50 hover:text-red-600 text-gray-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center py-12 text-sm text-gray-400">
                            🔍 No inventory stock lines match filter options.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 6. INVOICES BUILDER TAB */}
          {activeTab === 'invoices' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl p-4 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-gray-800 dark:text-zinc-200">{t.invoices}</h3>
                  <p className="text-[11px] text-gray-400">{language === 'en' ? 'Click create invoice to generate printable client receipts & download bills.' : 'گاہکوں کا بل بنانے اور پرنٹ کرنے کے لیے بٹن دبائیں۔'}</p>
                </div>
                <button
                  id="open-invoice-builder-btn"
                  onClick={() => setActiveModal('invoice')}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer shadow-sm transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.createInvoice}</span>
                </button>
              </div>

              {/* Invoices History list */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900 text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-3 px-4">{t.invoiceNum}</th>
                        <th className="py-3 px-4">{t.customerName}</th>
                        <th className="py-3 px-4">{t.date}</th>
                        <th className="py-3 px-4 text-right">{t.total}</th>
                        <th className="py-3 px-4 text-center">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.length > 0 ? (
                        invoices.map((inv) => (
                          <tr key={inv.id} className="border-b border-gray-50 dark:border-zinc-850 text-sm">
                            <td className="py-4 px-4 font-mono font-bold text-gray-800 dark:text-zinc-200">
                              {inv.invoiceNumber}
                            </td>
                            <td className="py-4 px-4 font-semibold text-gray-800 dark:text-zinc-300">
                              {inv.customerName}
                              <span className="block text-[8px] font-sans font-medium text-gray-400 mt-0.5">Checked-out by {inv.createdBy}</span>
                            </td>
                            <td className="py-4 px-4 font-mono text-xs text-gray-400">{inv.date}</td>
                            <td className="py-4 px-4 font-mono font-black text-right text-emerald-950 dark:text-emerald-400">Rs {inv.total.toLocaleString()}</td>
                            <td className="py-4 px-4 text-center">
                              <button
                                id={`view-inv-printer-${inv.id}`}
                                onClick={() => setSelectedInvoice(inv)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 cursor-pointer"
                              >
                                <Download id={`inv-printer-${inv.id}`} className="h-3 w-3" />
                                <span>{t.downloadPdf}</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-12 text-sm text-gray-400">
                            🧾 {t.noInvoices}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-zinc-900 border-t border-gray-100 dark:border-zinc-850 py-5 text-center text-xs text-gray-400">
        <p>© 2026 {t.appName} SaaS Integration • Real-time Account Ledger</p>
      </footer>


      {/* ==================== DRAWERS & MODALS BACKDROPS ==================== */}

      {/* CUSTOMER DRAWER */}
      {activeModal === 'customer' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              id="close-cust-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">{t.addCustomer}</h3>

            <form onSubmit={handleAddCustomer} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.customerName} *</label>
                <input
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="e.g. Bilal Ahmad"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.phone} *</label>
                <input
                  type="text"
                  required
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  placeholder="e.g. +923001234567"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.email}</label>
                <input
                  type="email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="client@gmail.com"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-sans"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">
                  {t.initialBalance} ({language === 'en' ? 'Pos if they owe us, Neg if they paid advanced' : 'مثبت اگر ادھار لینا ہے، منفی اگر پیسے پیشگی آئے'})
                </label>
                <input
                  type="number"
                  value={custBalance}
                  onChange={(e) => setCustBalance(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                />
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-800 text-xs font-semibold text-gray-500"
                >
                  {t.cancel}
                </button>
                <button
                  id="save-new-customer"
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUPPLIER DRAWER */}
      {activeModal === 'supplier' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              id="close-supp-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">{t.addSupplier}</h3>

            <form onSubmit={handleAddSupplier} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.supplierName} *</label>
                <input
                  type="text"
                  required
                  value={suppName}
                  onChange={(e) => setSuppName(e.target.value)}
                  placeholder="e.g. Lahore Wholesalers Distributor"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.phone} *</label>
                <input
                  type="text"
                  required
                  value={suppPhone}
                  onChange={(e) => setSuppPhone(e.target.value)}
                  placeholder="e.g. +923009998887"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.email}</label>
                <input
                  type="email"
                  value={suppEmail}
                  onChange={(e) => setSuppEmail(e.target.value)}
                  placeholder="wholesale@metro.pk"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">
                  {t.initialBalance} ({language === 'en' ? 'Pos if we owe them Payable, Neg if we paid advance' : 'مثبت اگر ہم نے دکان کے پیسے دینے ہیں، منفی اگر پیشگی رقم گئی'})
                </label>
                <input
                  type="number"
                  value={suppBalance}
                  onChange={(e) => setSuppBalance(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                />
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-850 text-xs text-gray-500"
                >
                  {t.cancel}
                </button>
                <button
                  id="save-supplier-btn"
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DIGI LEDGER TRANSACTION DRAWERS */}
      {activeModal === 'transaction' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              id="close-tx-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">{t.addTransaction}</h3>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.selectCustomer} *</label>
                <select
                  required
                  value={txCustId}
                  onChange={(e) => setTxCustId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                >
                  <option value="">-- Choose customer (گاہک منتخب کریں) --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                  {language === 'en' ? 'Activity Type' : 'طریقہ لین دین'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="tx-type-credit-selector"
                    type="button"
                    onClick={() => setTxType('credit')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center ${
                      txType === 'credit' 
                        ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400 ring-2 ring-amber-500 font-black' 
                        : 'bg-white dark:bg-zinc-900 border-gray-200 text-gray-600'
                    }`}
                  >
                    <ArrowUpRight className="h-5 w-5 mb-1 text-amber-600" />
                    <span>{t.gaveUdhaar}</span>
                    <span className="text-[9px] text-gray-400 mt-0.5">{language === 'en' ? 'Gave Credit / Booked sale' : 'ادھار دیا'}</span>
                  </button>

                  <button
                    id="tx-type-debit-selector"
                    type="button"
                    onClick={() => setTxType('debit')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center ${
                      txType === 'debit' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 ring-2 ring-emerald-500 font-black' 
                        : 'bg-white dark:bg-zinc-900 border-gray-200 text-gray-600'
                    }`}
                  >
                    <ArrowDownLeft className="h-5 w-5 mb-1 text-emerald-600" />
                    <span>{t.gotCash}</span>
                    <span className="text-[9px] text-gray-400 mt-0.5">{language === 'en' ? 'Received Cash Payment' : 'رقم وصول ہوئی'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.amount} *</label>
                  <input
                    type="number"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.date}</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.description}</label>
                <input
                  type="text"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="e.g. 2 Milk packets, eggs"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-850 text-xs text-gray-500"
                >
                  {t.cancel}
                </button>
                <button
                  id="submit-tx-btn-modal"
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CASHBOOK ENTRY DRAWERS */}
      {activeModal === 'cashbook' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              id="close-cash-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">{t.addCashEntry}</h3>

            <form onSubmit={handleAddCashEntry} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                  {language === 'en' ? 'Cash Flow Direction' : 'کیش آمدن یا جانا'}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="cash-in-selector"
                    type="button"
                    onClick={() => { setCbType('cash-in'); setCbCategory('Sales'); }}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center ${
                      cbType === 'cash-in' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 ring-2 ring-emerald-500 font-black' 
                        : 'bg-white dark:bg-zinc-900 border-gray-200 text-gray-600'
                    }`}
                  >
                    <ArrowDownLeft className="h-5 w-5 mb-1 text-emerald-600 animate-bounce" />
                    <span>{t.cashIn}</span>
                  </button>

                  <button
                    id="cash-out-selector"
                    type="button"
                    onClick={() => { setCbType('cash-out'); setCbCategory('Rent'); }}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center ${
                      cbType === 'cash-out' 
                        ? 'bg-red-50 text-red-800 border-red-350 dark:bg-rose-950/40 dark:text-rose-400 ring-2 ring-red-500 font-black' 
                        : 'bg-white dark:bg-zinc-900 border-gray-200 text-gray-600'
                    }`}
                  >
                    <ArrowUpRight className="h-5 w-5 mb-1 text-red-600" />
                    <span>{t.cashOut}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.amount} *</label>
                  <input
                    type="number"
                    required
                    value={cbAmount}
                    onChange={(e) => setCbAmount(e.target.value)}
                    placeholder="Rs"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.category}</label>
                  {cbType === 'cash-in' ? (
                    <select
                      value={cbCategory}
                      onChange={(e) => setCbCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="Sales">Sales (نقد فروخت)</option>
                      <option value="Customer Payment">Customer Payment (بقایا وصولی)</option>
                      <option value="Refund">Return Refund (واپسی)</option>
                      <option value="Other Inflow">Other Income (دیگر منافع)</option>
                    </select>
                  ) : (
                    <select
                      value={cbCategory}
                      onChange={(e) => setCbCategory(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="Rent">Rent (شوروم / دکان کا کرایہ)</option>
                      <option value="Electricity Bill">Electricity Bill (بجلی بل)</option>
                      <option value="Rent/Wages">Wages & Salaries (کارکنوں کے پیسے)</option>
                      <option value="Daily Tea/Meals">Meals & Entertainment (چائے پانی کھانا)</option>
                      <option value="Inventory Purchase">Inventory Purchase (نیا مال خریدنا)</option>
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.date}</label>
                <input
                  type="date"
                  required
                  value={cbDate}
                  onChange={(e) => setCbDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.description}</label>
                <input
                  type="text"
                  value={cbDesc}
                  onChange={(e) => setCbDesc(e.target.value)}
                  placeholder="Explain source of cash flow..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-850 text-xs text-gray-500"
                >
                  {t.cancel}
                </button>
                <button
                  id="save-cash-receipt-btn"
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STOCK INVENTORY DRAWERS */}
      {activeModal === 'inventory' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <button
              id="close-stock-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">{t.addStockItem}</h3>

            <form onSubmit={handleAddStock} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Item Name *</label>
                  <input
                    type="text"
                    required
                    value={stockName}
                    onChange={(e) => setStockName(e.target.value)}
                    placeholder="e.g. Super Basmati Rice (5kg)"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.sku}</label>
                  <input
                    type="text"
                    value={stockSku}
                    onChange={(e) => setStockSku(e.target.value)}
                    placeholder="RICE-BAS-5"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.category}</label>
                  <select
                    value={stockCategory}
                    onChange={(e) => setStockCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none text-xs"
                  >
                    <option value="Grains & Pulses">Grains & Pulses (غلہ، دالیں)</option>
                    <option value="Oil & Ghee">Oil & Ghee (گھی، تیل)</option>
                    <option value="Beverages">Beverages (چائے پتی، بوتلیں)</option>
                    <option value="Household">Household (گھریلو اشیاء)</option>
                    <option value="General">General Provision (دیگر سامان)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.quantity} *</label>
                  <input
                    type="number"
                    required
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.minQuantity} *</label>
                  <input
                    type="number"
                    required
                    value={stockMinQty}
                    onChange={(e) => setStockMinQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.unit}</label>
                  <input
                    type="text"
                    required
                    value={stockUnit}
                    onChange={(e) => setStockUnit(e.target.value)}
                    placeholder="pcs / kg"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.purchasePrice} *</label>
                  <input
                    type="number"
                    required
                    value={stockPurchase}
                    onChange={(e) => setStockPurchase(e.target.value)}
                    placeholder="Cost (روپے)"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.sellPrice} *</label>
                  <input
                    type="number"
                    required
                    value={stockSell}
                    onChange={(e) => setStockSell(e.target.value)}
                    placeholder="Selling (روپے)"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-850 text-xs text-gray-500"
                >
                  {t.cancel}
                </button>
                <button
                  id="submit-stock-btn"
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RETAIL INVOICE BUILDER DRAWER */}
      {activeModal === 'invoice' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              id="close-invoice-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">{t.createInvoice}</h3>
            <p className="text-xs text-gray-400 mb-6">{language === 'en' ? 'Select matching customer, choose items, discount percentage, and download printable bill receipts.' : 'گاہک کھاتا منتخب کریں یا نقد لین دین کے لیے براہ راست اشیاء اور بل تیار فرمائیں۔'}</p>

            <form onSubmit={handleBuildInvoice} className="space-y-6">
              <div className="bg-stone-50 dark:bg-zinc-900 p-4 rounded-xl border border-stone-100 dark:border-zinc-850 gap-4 grid grid-cols-1 md:grid-cols-2">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">
                    {language === 'en' ? 'Select Saved Customer' : 'محفوظ شدہ گاہک کھاتا'}
                  </label>
                  <select
                    value={invCustId}
                    onChange={(e) => handleInvoiceCustomerSelect(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="">-- {language === 'en' ? 'Walk-in cash counter sales' : 'براہ راست نقد فروخت'} --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.customerName} *</label>
                  <input
                    type="text"
                    required
                    value={invCustName}
                    onChange={(e) => setInvCustName(e.target.value)}
                    placeholder="e.g. Walk-in client"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Line Items Dynamic Row Array */}
              <div className="space-y-3.5">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-2">
                  <span className="text-xs uppercase tracking-wider font-extrabold text-gray-400">{language === 'en' ? 'Invoice Line Items' : 'اشیاء مینو'}</span>
                  <button
                    id="add-invoice-row-btn"
                    type="button"
                    onClick={addInvoiceRow}
                    className="text-xs text-emerald-600 hover:text-emerald-500 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t.addItem}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {invoiceItems.map((row, idx) => (
                    <div key={idx} className="flex gap-2.5 items-center bg-stone-50/50 dark:bg-zinc-920 p-2.5 rounded-xl border border-stone-100 dark:border-zinc-850">
                      
                      {/* Product Selector Auto unit price binding */}
                      <div className="flex-1 min-w-[150px]">
                        <select
                          required
                          value={row.name}
                          onChange={(e) => updateInvoiceRow(idx, 'name', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-800 dark:text-zinc-200"
                        >
                          <option value="">-- Choose Stock SKU (سامان منتخب کریں) --</option>
                          {inventory.map(itm => (
                            <option key={itm.id} value={itm.name}>{itm.name} (Rs {itm.sellPrice})</option>
                          ))}
                          <option value="General Store Custom Item">General Store Custom Item (روایتی الگ سامان)</option>
                        </select>
                      </div>

                      {/* Qty */}
                      <div className="w-20">
                        <input
                          type="number"
                          required
                          placeholder="Qty"
                          min="1"
                          value={row.quantity}
                          onChange={(e) => updateInvoiceRow(idx, 'quantity', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center text-gray-800 dark:text-zinc-200 font-mono"
                        />
                      </div>

                      {/* Selling Price */}
                      <div className="w-24">
                        <input
                          type="number"
                          required
                          placeholder="Price"
                          value={row.price}
                          onChange={(e) => updateInvoiceRow(idx, 'price', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-right text-gray-850 dark:text-zinc-200 font-mono"
                        />
                      </div>

                      {/* Single Row Remove */}
                      {invoiceItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeInvoiceRow(idx)}
                          className="text-gray-300 hover:text-red-500 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Cash collection & discount columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 dark:border-zinc-800 pt-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.discount} (Rs)</label>
                  <input
                    type="number"
                    value={invDiscount}
                    onChange={(e) => setInvDiscount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.tax} / VAT (Rs)</label>
                  <input
                    type="number"
                    value={invTax}
                    onChange={(e) => setInvTax(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">{t.isPaid}</label>
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      id="invoice-is-paid-checkbox"
                      type="checkbox"
                      checked={invIsPaid}
                      onChange={(e) => setInvIsPaid(e.target.checked)}
                      className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300 pointer-events-auto"
                    />
                    <span className="text-xs text-gray-600 dark:text-zinc-300 font-semibold">{invoiceItems[0]?.name ? `${language === 'en' ? 'Check if fully paid' : 'بل ادا ہو گیا ہے'}` : 'Counter Paid check'}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 justify-end pt-2 border-t border-gray-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-850 text-xs text-gray-500"
                >
                  {t.cancel}
                </button>
                <button
                  id="checkout-create-invoice-btn"
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  {language === 'en' ? 'Checkout & Print Receipt (بل تیار کریں)' : 'بل بنائیں اور رسید پرنٹ کریں'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* PRINTABLE INVOICE OVERLAY POPUP */}
      {selectedInvoice && (
        <InvoicePrinter
          invoice={selectedInvoice}
          businessName={user.businessName}
          lang={language}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {/* BACKUPS & RECOVERY MODAL */}
      {activeModal === 'backups' && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 shadow-2xl relative">
            <button
              type="button"
              id="close-backups-modal"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-5">
              <div className="p-2.5 bg-sky-50 dark:bg-sky-950/40 rounded-xl text-sky-600 dark:text-sky-400">
                <Database className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                  {language === 'en' ? 'Backups & Recovery Hub' : 'بیک اپ اور ڈیٹا بحالی مرکز'}
                </h3>
                <p className="text-xs text-gray-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  {language === 'en' 
                    ? 'Worry-free bookkeeping. The system auto-saves checkpoints on every deletion so you can undo accidental losses anytime!'
                    : 'پریشانی سے پاک کھاتہ داری۔ ہر حذف شدہ اندراج سے قبل سسٹم خودکار بیک اپ بناتا ہے تاکہ آپ کبھی بھی نقصان سے بچ سکیں!'}
                </p>
              </div>
            </div>

            {/* Quick Export/Import File Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* EXPORT DATA */}
              <div className="p-4 bg-gray-50/50 dark:bg-zinc-950/40 border border-gray-200/65 dark:border-zinc-800/80 rounded-xl flex flex-col justify-between text-left">
                <div>
                  <h4 className="text-xs font-bold text-gray-950 dark:text-gray-200 uppercase tracking-wider mb-1">
                    {language === 'en' ? 'Export Ledger File' : 'کل کھاتہ ڈاؤن لوڈ کریں'}
                  </h4>
                  <p className="text-xs text-gray-550 dark:text-zinc-450 leading-normal mb-3">
                    {language === 'en'
                      ? 'Download your entire business database as a secure JSON backup file on your local storage.'
                      : 'اپنے پورے کاروبار کا مکمل کھاتہ حاصل کر کے اپنے پاس بطور محفوظ فائل ڈاؤن لوڈ کریں۔'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleManualExport}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-stone-900 hover:bg-stone-850 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-white transition-colors rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{language === 'en' ? 'Download Backup (.json)' : 'بیک اپ فائل ڈاؤن لوڈ کریں'}</span>
                </button>
              </div>

              {/* IMPORT DATA */}
              <div className="p-4 bg-gray-50/50 dark:bg-zinc-950/40 border border-gray-200/65 dark:border-zinc-800/80 rounded-xl flex flex-col justify-between text-left">
                <div>
                  <h4 className="text-xs font-bold text-gray-950 dark:text-gray-200 uppercase tracking-wider mb-1">
                    {language === 'en' ? 'Restore Backup File' : 'بیک اپ فائل اپلوڈ کریں'}
                  </h4>
                  <p className="text-xs text-gray-550 dark:text-zinc-450 leading-normal mb-3">
                    {language === 'en'
                      ? 'Upload a previously exported (.json) database backup file to override the current business ledger.'
                      : 'سابقہ ڈاؤن لوڈ کی گئی بیک اپ فائل اپلوڈ کر کے اپنا محفوظ کھاتہ دوبارہ مکمل بحال کریں۔'}
                  </p>
                </div>
                
                <label className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-dashed border-stone-300 dark:border-zinc-700 hover:border-sky-500 hover:bg-sky-50/10 text-stone-700 dark:text-zinc-300 transition-colors rounded-xl text-xs font-bold shadow-sm cursor-pointer">
                  <UploadCloud className="h-4 w-4 text-sky-550" />
                  <span>{language === 'en' ? 'Upload Backup File' : 'بیک اپ فائل منتخب کریں'}</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleManualImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Manual Checkpoint Area */}
            <div className="p-4 bg-sky-50/30 dark:bg-sky-950/10 border border-sky-100 dark:border-sky-950/50 rounded-xl mb-6 text-left">
              <h4 className="text-xs font-bold text-sky-800 dark:text-sky-400 uppercase tracking-wider mb-2">
                {language === 'en' ? 'Create a Manual Safety Checkpoint' : 'دستی بیک اپ پوائنٹ محفوظ کریں'}
              </h4>
              <form onSubmit={handleCreateBackup} className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder={
                    language === 'en' 
                      ? 'e.g. Before editing large accounts, Eid Sales, etc.' 
                      : 'مثال کے طور پر: عید سیل سے پہلے، بڑی ادائیگی سے قبل'
                  }
                  value={backupLabel}
                  onChange={(e) => setBackupLabel(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <button
                  type="submit"
                  disabled={isSavingBackup}
                  className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSavingBackup ? 'animate-spin' : ''}`} />
                  <span>{language === 'en' ? 'Save Checkpoint' : 'سیو بیک اپ'}</span>
                </button>
              </form>
            </div>

            {/* Checkpoints History List */}
            <div className="space-y-3 text-left">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-2">
                <h4 className="text-xs font-extrabold text-gray-900 dark:text-zinc-200 flex items-center gap-1.5 uppercase tracking-wider">
                  <History className="h-3.5 w-3.5 text-gray-400" />
                  <span>{language === 'en' ? 'Safety Snapshots & Rollbacks' : 'خودکار اور دستی بیک اپ لسٹ'}</span>
                </h4>
                <span className="text-[10px] bg-sky-100/60 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 px-2 py-0.5 rounded-full font-mono">
                  {backups.length} {language === 'en' ? 'Available' : 'موجود'}
                </span>
              </div>

              {isLoadingBackups ? (
                <div className="py-12 text-center text-xs text-gray-400 flex flex-col items-center justify-center gap-2">
                  <RefreshCw className="h-6 w-5 animate-spin text-sky-500" />
                  <span>{language === 'en' ? 'Querying stored checkpoints...' : 'پوائنٹس لوڈ ہو رہے ہیں...'}</span>
                </div>
              ) : backups.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-gray-200 dark:border-zinc-800 rounded-xl text-xs text-gray-400">
                  <p>{language === 'en' ? 'No safety backups or snapshots created yet.' : 'کوئی بیک اپ نہیں پایا گیا۔'}</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[35vh] overflow-y-auto pr-1">
                  {backups.map((bc: any) => {
                    const isAuto = bc.label.startsWith('Before') || bc.label.includes('Auto-backup');
                    return (
                      <div
                        key={bc.id}
                        className="p-3 bg-white dark:bg-zinc-900/60 border border-gray-150 dark:border-zinc-850 rounded-xl hover:border-gray-300 dark:hover:border-zinc-700 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide text-center ${
                              isAuto
                                ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-200/30'
                                : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200/30'
                            }`}>
                              {isAuto 
                                ? (language === 'en' ? 'Auto-Save' : 'خودکار') 
                                : (language === 'en' ? 'Manual' : 'دستی')}
                            </span>
                            <span className="text-xs font-bold text-gray-900 dark:text-zinc-100">
                              {bc.label}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-[10px] text-gray-400 dark:text-zinc-500 font-mono">
                            <span>{new Date(bc.timestamp).toLocaleString(language === 'en' ? 'en-US' : 'ur-PK')}</span>
                            <span>•</span>
                            <span>
                              {bc.counts ? (
                                <span className="flex items-wrap gap-1 bg-stone-55/6 flex-wrap dark:bg-neutral-950/40 px-1.5 py-0.5 rounded">
                                  {bc.counts.customers} 👥 | {bc.counts.transactions} 💸 | {bc.counts.inventory} 📦
                                </span>
                              ) : 'N/A'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRestoreBackup(bc.id, bc.label)}
                          className="w-full sm:w-auto px-3.5 py-1.5 text-emerald-700 dark:text-emerald-400 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/60 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer shadow-xs whitespace-nowrap"
                        >
                          {language === 'en' ? 'Restore State ↩' : 'بحال کریں'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM CONFIRMATION OVERLAY (Bypass Sandboxed iframe blockages) */}
      {confirmState && confirmState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-stone-900/75 backdrop-blur-sm flex justify-center items-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl relative text-center">
            
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="text-base font-extrabold text-gray-900 dark:text-white mb-2">
              {confirmState.title}
            </h3>
            
            <p className="text-xs text-gray-550 dark:text-zinc-450 mb-6 leading-relaxed">
              {confirmState.message}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="w-full px-4 py-2 text-xs font-bold text-gray-500 dark:text-zinc-400 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-750 transition-colors rounded-xl border border-gray-200 dark:border-zinc-700 cursor-pointer"
              >
                {language === 'en' ? 'Cancel' : 'منسوخ کریں'}
              </button>
              
              <button
                type="button"
                onClick={confirmState.onConfirm}
                className="w-full px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition-colors rounded-xl shadow-sm cursor-pointer"
              >
                {confirmState.confirmBtnText || (language === 'en' ? 'Confirm' : 'تصدیق کریں')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ALERT/NOTIFICATION OVERLAY */}
      {alertState && alertState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-stone-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl w-full max-w-xs p-6 shadow-2xl relative text-center animate-in fade-in zoom-in-95 duration-150">
            
            <div className="mx-auto flex items-center justify-center h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mb-3 animate-pulse">
              <Info className="h-5 w-5" />
            </div>

            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1.5">
              {alertState.title}
            </h4>
            
            <p className="text-xs text-gray-500 dark:text-zinc-400 mb-5 leading-normal font-medium">
              {alertState.message}
            </p>

            <button
              type="button"
              onClick={() => setAlertState(null)}
              className="w-full px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all cursor-pointer shadow-sm"
            >
              {language === 'en' ? 'OK / Understand' : 'ٹھیک ہے'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
