import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token (SIMPLIFICADO)
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor para respuestas (SIMPLIFICADO)
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.config?.url, error.response?.data);
    
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API (ACTUALIZADO)
export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }).then(response => {
      console.log('Login response:', response.data);
      return response.data;
    }),
  
  register: (userData: any) =>
    api.post('/auth/register', userData).then(response => {
      console.log('Register response:', response.data);
      return response.data;
    }),
  
  getProfile: () =>
    api.get('/auth/profile').then(response => response.data),
};

//export const dashboardApi = {
  //getStats: (): Promise<DashboardStats> =>
   // api.get('/reports/dashboard').then(response => response.data),
//};

// Users API
export const usersApi = {
  getUsers: (params?: any) =>
    api.get('/users', { params }).then(response => response.data),
  
  getUser: (id: string) =>
    api.get(`/users/${id}`).then(response => response.data),
  
  createUser: (userData: any) =>
    api.post('/users', userData).then(response => response.data),
  
  updateUser: (id: string, userData: any) =>
    api.put(`/users/${id}`, userData).then(response => response.data),
  
  deleteUser: (id: string) =>
    api.delete(`/users/${id}`),
};

// Inventory API
export const inventoryApi = {
  getProducts: (params?: any) =>
    api.get('/inventory/products', { params }).then(response => response.data),
  
  getProduct: (id: string) =>
    api.get(`/inventory/products/${id}`).then(response => response.data),
  
  createProduct: (productData: any) =>
    api.post('/inventory/products', productData).then(response => response.data),
  
  updateProduct: (id: string, productData: any) =>
    api.put(`/inventory/products/${id}`, productData).then(response => response.data),
  
  deleteProduct: (id: string) =>
    api.delete(`/inventory/products/${id}`),
  
  updateStock: (id: string, stockData: any) =>
    api.post(`/inventory/products/${id}/stock`, stockData).then(response => response.data),
  
  getCategories: () =>
    api.get('/inventory/categories').then(response => response.data),
  
  createCategory: (categoryData: any) =>
    api.post('/inventory/categories', categoryData).then(response => response.data),
  
  getKardex: (productId: string, params?: any) =>
    api.get(`/inventory/products/${productId}/kardex`, { params }).then(response => response.data),
  
  getLowStock: () =>
    api.get('/inventory/low-stock').then(response => response.data),
  
  getMovements: (params?: any) =>
    api.get('/inventory/movements', { params }).then(response => response.data),
  
  getSuppliers: (params?: any) =>
    api.get('/inventory/suppliers', { params }).then(response => response.data),
  
  createSupplier: (supplierData: any) =>
    api.post('/inventory/suppliers', supplierData).then(response => response.data),
};

// Sales API
export const salesApi = {
  getSales: (params?: any) =>
    api.get('/sales', { params }).then(response => response.data),
  
  getSale: (id: string) =>
    api.get(`/sales/${id}`).then(response => response.data),
  
  createSale: (saleData: any) =>
    api.post('/sales', saleData).then(response => response.data),
  
  cancelSale: (id: string, reason: string) =>
    api.put(`/sales/${id}/cancel`, { reason }).then(response => response.data),
  
  getCustomers: (params?: any) =>
    api.get('/sales/customers', { params }).then(response => response.data),
  
  createCustomer: (customerData: any) =>
    api.post('/sales/customers', customerData).then(response => response.data),
  
  getDailyReport: (params?: any) =>
    api.get('/sales/reports/daily', { params }).then(response => response.data),
};

// Purchases API
export const purchasesApi = {
  getPurchases: (params?: any) =>
    api.get('/purchases', { params }).then(response => response.data),
  
  getPurchase: (id: string) =>
    api.get(`/purchases/${id}`).then(response => response.data),
  
  createPurchase: (purchaseData: any) =>
    api.post('/purchases', purchaseData).then(response => response.data),
  
  cancelPurchase: (id: string, reason: string) =>
    api.put(`/purchases/${id}/cancel`, { reason }).then(response => response.data),
};

// HR API
export const hrApi = {
  getEmployees: (params?: any) =>
    api.get('/hr/employees', { params }).then(response => response.data),
  
  getEmployee: (id: string) =>
    api.get(`/hr/employees/${id}`).then(response => response.data),
  
  createEmployee: (employeeData: any) =>
    api.post('/hr/employees', employeeData).then(response => response.data),
  
  updateEmployee: (id: string, employeeData: any) =>
    api.put(`/hr/employees/${id}`, employeeData).then(response => response.data),
  
  deleteEmployee: (id: string) =>
    api.delete(`/hr/employees/${id}`),
  
  getDepartments: () =>
    api.get('/hr/departments').then(response => response.data),
  
  createDepartment: (departmentData: any) =>
    api.post('/hr/departments', departmentData).then(response => response.data),
};

// Licenses API
export const licensesApi = {
  getLicenses: () =>
    api.get('/licenses').then(response => response.data),
  
  getLicense: (id: string) =>
    api.get(`/licenses/${id}`).then(response => response.data),
  
  createLicense: (licenseData: any) =>
    api.post('/licenses', licenseData).then(response => response.data),
  
  updateLicense: (id: string, licenseData: any) =>
    api.put(`/licenses/${id}`, licenseData).then(response => response.data),
  
  validateLicense: () =>
    api.post('/licenses/validate').then(response => response.data),
};

export default api;