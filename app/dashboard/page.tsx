'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Alert,
} from '@mui/material';
import {
  AttachMoney,
  Inventory,
  People,
  Warning,
  Logout,
} from '@mui/icons-material';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar autenticación
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    console.log('Dashboard - Verificando autenticación...');
    console.log('Token:', token);
    console.log('User data:', userData);
    
    if (!token) {
      console.log('No hay token, redirigiendo a login...');
      router.push('/login');
      return;
    }
    
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
      }
    }
    
    setLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) {
    return (
      <Container sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <Typography>Cargando dashboard...</Typography>
      </Container>
    );
  }

  if (!user) {
    return null; // Será redirigido por el useEffect
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
            📊 Dashboard Principal
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Bienvenido, {user.name}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Logout />}
          onClick={handleLogout}
          color="error"
        >
          Cerrar Sesión
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <AttachMoney sx={{ mr: 2, color: 'success.main' }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    $0.00
                  </Typography>
                  <Typography color="textSecondary">
                    Ventas del Mes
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
                <Inventory sx={{ mr: 2, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    0
                  </Typography>
                  <Typography color="textSecondary">
                    Productos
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
                <People sx={{ mr: 2, color: 'secondary.main' }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    0
                  </Typography>
                  <Typography color="textSecondary">
                    Clientes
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
                <Warning sx={{ mr: 2, color: 'warning.main' }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    0
                  </Typography>
                  <Typography color="textSecondary">
                    Stock Bajo
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold">
          Sistema XILEF ERP - Funcionando Correctamente
        </Typography>
        <Typography paragraph>
          Usuario autenticado: <strong>{user.username}</strong>
        </Typography>
        <Typography paragraph>
          Rol: <strong>{user.role}</strong>
        </Typography>
        <Typography paragraph>
          Email: <strong>{user.email}</strong>
        </Typography>
        <Button
          variant="contained"
          onClick={() => router.push('/inventory')}
          sx={{ mt: 2 }}
        >
          Ir a Inventario
        </Button>
      </Paper>
    </Container>
  );
}