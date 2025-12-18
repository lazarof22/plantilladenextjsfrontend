export interface User {
  _id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  status: string;
  department?: string;
  phone?: string;
  address?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  code: string;
  name: string;
  category: Category;
  supplier?: Supplier;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  maxStock: number;
  status: string;
  description?: string;
  barcode?: string;
  taxRate: number;
  totalSold: number;
  totalPurchased: number;
  location?: string;
  hasExpiry: boolean;
  expiryDate?: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  status: string;
  parentCategory?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  _id: string;
  name: string;
  identification?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: string;
  type: string;
  creditLimit: number;
  currentBalance: number;
  totalPurchases: number;
  lastPurchaseDate?: string;
  contactInfo?: Record<string, any>;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  _id: string;
  invoiceNumber: string;
  customer?: Customer;
  date: string;
  items: SaleItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  status: string;
  paymentMethod: string;
  currency: string;
  exchangeRate: number;
  notes?: string;
  createdBy: User;
  paymentDetails?: Record<string, any>;
  changeAmount: number;
  amountPaid: number;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
  tax: number;
  taxRate: number;
}

export interface InventoryMovement {
  _id: string;
  product: Product;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  reference?: string;
  user?: User;
  date: string;
  unitCost?: number;
  totalCost?: number;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  _id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  ruc?: string;
  accountNumber?: string;
  status: string;
  paymentTerms?: Record<string, any>;
  productsSupplied: string[];
  totalPurchases: number;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  identification: string;
  email?: string;
  phone?: string;
  address?: string;
  department: Department;
  position: string;
  salary: number;
  status: string;
  hireDate: string;
  birthDate?: string;
  bankInfo?: Record<string, any>;
  emergencyContact?: Record<string, any>;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  _id: string;
  name: string;
  description?: string;
  manager?: string;
  budget: number;
  status: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface License {
  _id: string;
  licenseKey: string;
  companyName: string;
  contactEmail: string;
  startDate: string;
  endDate: string;
  status: string;
  plan: string;
  maxUsers: number;
  unlimitedUsers: boolean;
  allowedModules: string[];
  features: Record<string, any>;
  metadata?: Record<string, any>;
  lastValidation?: string;
  validationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalSales: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockProducts: number;
  recentSales: Sale[];
  topProducts: any[];
}
