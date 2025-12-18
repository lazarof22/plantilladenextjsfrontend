'use client';

import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tab,
  Tabs,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Inventory as InventoryIcon,
  Category,
  TrendingUp,
  Warning,
} from '@mui/icons-material';
import { inventoryApi } from '@/lib/api';
import { Product, Category as CategoryType, InventoryMovement } from '@/types';
import LoadingSpinner from '@/components/Common/LoadingSpinner';
import ConfirmDialog from '@/components/Common/ConfirmDialog';
import { useSnackbar } from 'notistack';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`inventory-tabpanel-${index}`}
      aria-labelledby={`inventory-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsData, categoriesData, movementsData] = await Promise.all([
        inventoryApi.getProducts(),
        inventoryApi.getCategories(),
        inventoryApi.getMovements({ limit: 10 })
      ]);
      
      setProducts(productsData.products);
      setCategories(categoriesData);
      setMovements(movementsData.movements);
    } catch (error) {
      console.error('Error loading inventory data:', error);
      enqueueSnackbar('Error al cargar los datos del inventario', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setOpenModal(true);
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setOpenModal(true);
  };

  const handleDelete = (product: Product) => {
    setProductToDelete(product);
    setOpenDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;

    try {
      await inventoryApi.deleteProduct(productToDelete._id);
      enqueueSnackbar('Producto eliminado correctamente', { variant: 'success' });
      loadData();
    } catch (error) {
      enqueueSnackbar('Error al eliminar el producto', { variant: 'error' });
    } finally {
      setOpenDeleteDialog(false);
      setProductToDelete(null);
    }
  };

  const handleSave = async (productData: any) => {
    try {
      if (selectedProduct) {
        await inventoryApi.updateProduct(selectedProduct._id, productData);
        enqueueSnackbar('Producto actualizado correctamente', { variant: 'success' });
      } else {
        await inventoryApi.createProduct(productData);
        enqueueSnackbar('Producto creado correctamente', { variant: 'success' });
      }
      setOpenModal(false);
      loadData();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Error al guardar el producto';
      enqueueSnackbar(message, { variant: 'error' });
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockProducts = products.filter(p => p.stock <= p.minStock);

  if (loading) {
    return <LoadingSpinner message="Cargando inventario..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          <InventoryIcon sx={{ mr: 2, verticalAlign: 'middle' }} />
          Gestión de Inventario
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleCreate}
        >
          Nuevo Producto
        </Button>
      </Box>

      {/* Resumen rápido */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <InventoryIcon color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {products.length}
                  </Typography>
                  <Typography color="textSecondary">
                    Total Productos
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Category color="secondary" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {categories.length}
                  </Typography>
                  <Typography color="textSecondary">
                    Categorías
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Warning color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {lowStockProducts.length}
                  </Typography>
                  <Typography color="textSecondary">
                    Stock Bajo
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TrendingUp color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {movements.length}
                  </Typography>
                  <Typography color="textSecondary">
                    Movimientos Hoy
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper>
        <Tabs value={tabValue} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="Productos" />
          <Tab label="Categorías" />
          <Tab label="Movimientos" />
          <Tab label="Stock Bajo" />
        </Tabs>

        {/* Tabla de Productos */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ p: 2 }}>
            <TextField
              fullWidth
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
              sx={{ mb: 3 }}
            />
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Código</TableCell>
                    <TableCell>Producto</TableCell>
                    <TableCell>Categoría</TableCell>
                    <TableCell align="right">P. Compra</TableCell>
                    <TableCell align="right">P. Venta</TableCell>
                    <TableCell align="right">Stock</TableCell>
                    <TableCell align="right">Stock Mín.</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {product.code}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography fontWeight="medium">
                            {product.name}
                          </Typography>
                          {product.barcode && (
                            <Typography variant="caption" color="textSecondary">
                              Código: {product.barcode}
                            </Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        {product.category?.name}
                      </TableCell>
                      <TableCell align="right">
                        ${product.purchasePrice.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold" color="success.main">
                          ${product.salePrice.toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={product.stock}
                          color={
                            product.stock === 0 ? 'error' :
                            product.stock <= product.minStock ? 'warning' : 'success'
                          }
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        {product.minStock}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={product.status}
                          color={product.status === 'active' ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="primary"
                          onClick={() => handleEdit(product)}
                          size="small"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(product)}
                          size="small"
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredProducts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align="center">
                        <Typography color="textSecondary" sx={{ py: 3 }}>
                          No se encontraron productos
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>

        {/* Categorías */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ p: 2 }}>
            <Button variant="contained" startIcon={<Add />} sx={{ mb: 3 }}>
              Nueva Categoría
            </Button>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nombre</TableCell>
                    <TableCell>Descripción</TableCell>
                    <TableCell>Productos</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell align="center">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((category) => (
                    <TableRow key={category._id} hover>
                      <TableCell>
                        <Typography fontWeight="medium">
                          {category.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {category.description || '-'}
                      </TableCell>
                      <TableCell>
                        {products.filter(p => p.category?._id === category._id).length}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={category.status}
                          color={category.status === 'active' ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton color="primary" size="small">
                          <Edit />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>

        {/* Movimientos */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ p: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Producto</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell align="right">Cantidad</TableCell>
                    <TableCell align="right">Stock Anterior</TableCell>
                    <TableCell align="right">Stock Nuevo</TableCell>
                    <TableCell>Razón</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {movements.map((movement) => (
                    <TableRow key={movement._id} hover>
                      <TableCell>
                        {new Date(movement.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {movement.product.name}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={movement.type}
                          color={
                            movement.type === 'in' ? 'success' :
                            movement.type === 'out' ? 'error' : 'warning'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        {movement.quantity}
                      </TableCell>
                      <TableCell align="right">
                        {movement.previousStock}
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold">
                          {movement.newStock}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {movement.reason}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </TabPanel>

        {/* Stock Bajo */}
        <TabPanel value={tabValue} index={3}>
          <Box sx={{ p: 2 }}>
            {lowStockProducts.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Producto</TableCell>
                      <TableCell>Código</TableCell>
                      <TableCell align="right">Stock Actual</TableCell>
                      <TableCell align="right">Stock Mínimo</TableCell>
                      <TableCell>Diferencia</TableCell>
                      <TableCell align="center">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lowStockProducts.map((product) => (
                      <TableRow key={product._id} hover>
                        <TableCell>
                          <Typography fontWeight="medium">
                            {product.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {product.code}
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={product.stock}
                            color="error"
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          {product.minStock}
                        </TableCell>
                        <TableCell>
                          <Typography color="error" fontWeight="medium">
                            -{product.minStock - product.stock}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Button variant="outlined" size="small">
                            Reabastecer
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box textAlign="center" py={4}>
                <Warning sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                <Typography variant="h6" color="success.main">
                  ¡Excelente! No hay productos con stock bajo
                </Typography>
              </Box>
            )}
          </Box>
        </TabPanel>
      </Paper>

      {/* Modal de Producto */}
      <ProductModal
        open={openModal}
        product={selectedProduct}
        categories={categories}
        onClose={() => setOpenModal(false)}
        onSave={handleSave}
      />

      {/* Dialogo de Confirmación */}
      <ConfirmDialog
        open={openDeleteDialog}
        title="Eliminar Producto"
        message={`¿Está seguro de eliminar el producto "${productToDelete?.name}"? Esta acción no se puede deshacer.`}
        onConfirm={confirmDelete}
        onCancel={() => setOpenDeleteDialog(false)}
        confirmText="Eliminar"
        severity="error"
      />
    </Container>
  );
}

// Modal para crear/editar productos
interface ProductModalProps {
  open: boolean;
  product: Product | null;
  categories: CategoryType[];
  onClose: () => void;
  onSave: (data: any) => void;
}

function ProductModal({ open, product, categories, onClose, onSave }: ProductModalProps) {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: '',
    unit: 'unit',
    purchasePrice: 0,
    salePrice: 0,
    stock: 0,
    minStock: 0,
    maxStock: 0,
    description: '',
    barcode: '',
    taxRate: 0,
    location: '',
  });

  useEffect(() => {
    if (product) {
      setFormData({
        code: product.code,
        name: product.name,
        category: product.category?._id || '',
        unit: product.unit,
        purchasePrice: product.purchasePrice,
        salePrice: product.salePrice,
        stock: product.stock,
        minStock: product.minStock,
        maxStock: product.maxStock,
        description: product.description || '',
        barcode: product.barcode || '',
        taxRate: product.taxRate,
        location: product.location || '',
      });
    } else {
      setFormData({
        code: '',
        name: '',
        category: '',
        unit: 'unit',
        purchasePrice: 0,
        salePrice: 0,
        stock: 0,
        minStock: 0,
        maxStock: 0,
        description: '',
        barcode: '',
        taxRate: 0,
        location: '',
      });
    }
  }, [product]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {product ? 'Editar Producto' : 'Nuevo Producto'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
              <TextField
                label="Código *"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                sx={{ minWidth: 200 }}
                required
              />
              <TextField
                label="Código de Barras"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Nombre *"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                sx={{ minWidth: 200 }}
              />
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Categoría</InputLabel>
                <Select
                  value={formData.category}
                  label="Categoría"
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {categories.map((category) => (
                    <MenuItem key={category._id} value={category._id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Unidad</InputLabel>
                <Select
                  value={formData.unit}
                  label="Unidad"
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                >
                  <MenuItem value="unit">Unidad</MenuItem>
                  <MenuItem value="kg">Kilogramo</MenuItem>
                  <MenuItem value="g">Gramo</MenuItem>
                  <MenuItem value="l">Litro</MenuItem>
                  <MenuItem value="ml">Mililitro</MenuItem>
                  <MenuItem value="box">Caja</MenuItem>
                  <MenuItem value="pack">Paquete</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Precio Compra *"
                type="number"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) })}
                required
                inputProps={{ min: 0, step: 0.01 }}
                sx={{ MaxWidth: 200 }}
              />
              <TextField
                label="Precio Venta *"
                type="number"
                value={formData.salePrice}
                onChange={(e) => setFormData({ ...formData, salePrice: parseFloat(e.target.value) })}
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
              <TextField
                label="IVA %"
                type="number"
                value={formData.taxRate}
                onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) })}
                inputProps={{ min: 0, max: 100, step: 0.1 }}
              />
              <TextField
                label="Stock *"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                required
                inputProps={{ min: 0 }}
              />
              <TextField
                label="Stock Mínimo *"
                type="number"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) })}
                required
                inputProps={{ min: 0 }}
              />
              <TextField
                label="Stock Máximo"
                type="number"
                value={formData.maxStock}
                onChange={(e) => setFormData({ ...formData, maxStock: parseInt(e.target.value) })}
                inputProps={{ min: 0 }}
              />
              <TextField
                label="Ubicación"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
              <TextField
                label="Descripción"
                fullWidth
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained">
            {product ? 'Actualizar' : 'Crear'} Producto
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}