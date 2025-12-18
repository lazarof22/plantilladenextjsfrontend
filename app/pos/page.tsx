'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Box,
  TextField,
  Card,
  CardContent,
  IconButton,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add,
  Remove,
  Delete,
  PointOfSale,
  Search,
  PersonAdd,
  Receipt,
} from '@mui/icons-material';
import { inventoryApi, salesApi } from '@/lib/api';
import { Product, Customer } from '@/types';
import { useSnackbar } from 'notistack';

interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  total: number;
}

export default function PosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [amountPaid, setAmountPaid] = useState(0);
  const [openCustomerModal, setOpenCustomerModal] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsData, customersData] = await Promise.all([
        inventoryApi.getProducts(),
        salesApi.getCustomers()
      ]);
      setProducts(productsData.products);
      setCustomers(customersData.customers);
    } catch (error) {
      console.error('Error loading POS data:', error);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.product._id === product._id);
    
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(cart.map(item =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
            : item
        ));
      } else {
        enqueueSnackbar('Stock insuficiente', { variant: 'warning' });
      }
    } else {
      if (product.stock > 0) {
        setCart([...cart, {
          product,
          quantity: 1,
          unitPrice: product.salePrice,
          discount: 0,
          total: product.salePrice
        }]);
      } else {
        enqueueSnackbar('Producto sin stock', { variant: 'warning' });
      }
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    const product = products.find(p => p._id === productId);
    if (product && newQuantity > product.stock) {
      enqueueSnackbar('Stock insuficiente', { variant: 'warning' });
      return;
    }

    setCart(cart.map(item =>
      item.product._id === productId
        ? { ...item, quantity: newQuantity, total: newQuantity * item.unitPrice }
        : item
    ));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product._id !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = cart.reduce((sum, item) => sum + (item.total * (item.product.taxRate || 0) / 100), 0);
  const total = subtotal + taxAmount;
  const change = amountPaid - total;

  const processSale = async () => {
    if (cart.length === 0) {
      enqueueSnackbar('Agregue productos al carrito', { variant: 'warning' });
      return;
    }

    if (paymentMethod === 'cash' && amountPaid < total) {
      enqueueSnackbar('Monto insuficiente', { variant: 'warning' });
      return;
    }

    try {
      const saleData = {
        customer: selectedCustomer || undefined,
        items: cart.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          taxRate: item.product.taxRate,
        })),
        paymentMethod,
        amountPaid: paymentMethod === 'cash' ? amountPaid : total,
        paymentDetails: paymentMethod !== 'cash' ? { method: paymentMethod } : undefined,
      };

      await salesApi.createSale(saleData);
      enqueueSnackbar('Venta procesada correctamente', { variant: 'success' });
      setCart([]);
      setAmountPaid(0);
      setSelectedCustomer('');
      loadData(); // Recargar productos para actualizar stock
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al procesar la venta';
      enqueueSnackbar(message, { variant: 'error' });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
        <PointOfSale sx={{ mr: 2, verticalAlign: 'middle' }} />
        Punto de Venta
      </Typography>

      <Grid container spacing={3}>
        {/* Panel de Productos */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Buscar producto por nombre, código o código de barras..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Paper>

          <Grid container spacing={2}>
            {filteredProducts.map((product) => (
              <Grid item xs={6} sm={4} md={3} key={product._id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': { 
                      transform: 'translateY(-2px)',
                      boxShadow: 3
                    }
                  }}
                  onClick={() => addToCart(product)}
                >
                  <CardContent sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h6" color="primary" gutterBottom>
                      ${product.salePrice.toFixed(2)}
                    </Typography>
                    <Typography variant="body2" fontWeight="medium" gutterBottom>
                      {product.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary" display="block">
                      {product.code}
                    </Typography>
                    <Chip
                      label={`Stock: ${product.stock}`}
                      size="small"
                      color={product.stock === 0 ? 'error' : product.stock <= product.minStock ? 'warning' : 'success'}
                      variant="outlined"
                      sx={{ mt: 1 }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Panel de Venta */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, position: 'sticky', top: 100 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Venta Actual
            </Typography>

            {/* Selección de Cliente */}
            <Box sx={{ mb: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Cliente</InputLabel>
                <Select
                  value={selectedCustomer}
                  label="Cliente"
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Cliente General</em>
                  </MenuItem>
                  {customers.map((customer) => (
                    <MenuItem key={customer._id} value={customer._id}>
                      {customer.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                startIcon={<PersonAdd />}
                size="small"
                sx={{ mt: 1 }}
                onClick={() => setOpenCustomerModal(true)}
              >
                Nuevo Cliente
              </Button>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Items del Carrito */}
            <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
              {cart.map((item) => (
                <Box key={item.product._id} sx={{ mb: 2, p: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" fontWeight="medium">
                        {item.product.name}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        ${item.unitPrice.toFixed(2)} x {item.quantity}
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight="bold">
                      ${item.total.toFixed(2)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                      >
                        <Remove fontSize="small" />
                      </IconButton>
                      <Typography variant="body2" sx={{ mx: 1 }}>
                        {item.quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                      >
                        <Add fontSize="small" />
                      </IconButton>
                    </Box>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeFromCart(item.product._id)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              ))}
              {cart.length === 0 && (
                <Typography color="textSecondary" textAlign="center" py={3}>
                  No hay productos en el carrito
                </Typography>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Totales */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Subtotal:</Typography>
                <Typography>${subtotal.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>IVA:</Typography>
                <Typography>${taxAmount.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">Total:</Typography>
                <Typography variant="h6" fontWeight="bold" color="primary">
                  ${total.toFixed(2)}
                </Typography>
              </Box>
            </Box>

            {/* Método de Pago */}
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel>Método de Pago</InputLabel>
              <Select
                value={paymentMethod}
                label="Método de Pago"
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <MenuItem value="cash">Efectivo</MenuItem>
                <MenuItem value="card">Tarjeta</MenuItem>
                <MenuItem value="transfer">Transferencia</MenuItem>
                <MenuItem value="credit">Crédito</MenuItem>
              </Select>
            </FormControl>

            {paymentMethod === 'cash' && (
              <TextField
                fullWidth
                label="Monto Recibido"
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(parseFloat(e.target.value))}
                size="small"
                sx={{ mb: 2 }}
              />
            )}

            {paymentMethod === 'cash' && amountPaid > 0 && (
              <Box sx={{ mb: 2, p: 1, backgroundColor: 'success.light', borderRadius: 1 }}>
                <Typography variant="body2" fontWeight="bold" color="success.dark">
                  Vuelto: ${change > 0 ? change.toFixed(2) : '0.00'}
                </Typography>
              </Box>
            )}

            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<Receipt />}
              onClick={processSale}
              disabled={cart.length === 0 || (paymentMethod === 'cash' && amountPaid < total)}
            >
              Procesar Venta
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Modal para nuevo cliente */}
      <CustomerModal
        open={openCustomerModal}
        onClose={() => setOpenCustomerModal(false)}
        onSave={async (customerData) => {
          try {
            await salesApi.createCustomer(customerData);
            enqueueSnackbar('Cliente creado correctamente', { variant: 'success' });
            setOpenCustomerModal(false);
            loadData();
          } catch (error) {
            enqueueSnackbar('Error al crear el cliente', { variant: 'error' });
          }
        }}
      />
    </Container>
  );
}

// Modal para crear cliente
interface CustomerModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}

function CustomerModal({ open, onClose, onSave }: CustomerModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    identification: '',
    email: '',
    phone: '',
    address: '',
    type: 'individual',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Nuevo Cliente</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nombre *"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Identificación"
                value={formData.identification}
                onChange={(e) => setFormData({ ...formData, identification: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={formData.type}
                  label="Tipo"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <MenuItem value="individual">Persona Natural</MenuItem>
                  <MenuItem value="company">Empresa</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Teléfono"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Dirección"
                multiline
                rows={2}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">
            Crear Cliente
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}