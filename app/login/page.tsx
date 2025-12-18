'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Lock, Business, PersonAdd } from '@mui/icons-material';
import { authApi } from '@/lib/api';

export default function LoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Verificar si ya está autenticado
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      console.log('Ya autenticado, redirigiendo...');
      router.push('/dashboard');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    console.log('Iniciando login con:', { username, password });

    try {
      const data = await authApi.login(username, password);
      console.log('Login exitoso, datos:', data);

      // Guardar en localStorage
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      console.log('Redirigiendo a dashboard...');
      
      // Forzar recarga completa para limpiar caché
      window.location.href = '/dashboard';
      
    } catch (error: any) {
      console.error('Error en login:', error);
      
      let message = 'Error al iniciar sesión';
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      setError(message);
      setLoading(false);
    }
  };

  // Si ya hay token, mostrar loading
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setLoading(true);
    }
  }, []);

  if (loading && localStorage.getItem('token')) {
    return (
      <Container sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography>Redirigiendo al dashboard...</Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Container 
      component="main" 
      maxWidth="xs" 
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Paper 
        elevation={10} 
        sx={{ 
          padding: 4, 
          width: '100%',
          borderRadius: 2,
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Business sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
          <Typography component="h1" variant="h4" gutterBottom fontWeight="bold">
            SISTEMA XILEF
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Sistema Integral ERP
          </Typography>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="Usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
            autoFocus
          />
          <TextField
            margin="normal"
            required
            fullWidth
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <Lock />}
            sx={{ mt: 3, mb: 2, py: 1.5 }}
          >
            {loading ? 'Iniciando sesión...' : 'Ingresar al Sistema'}
          </Button>

          <Button
            fullWidth
            variant="outlined"
            size="large"
            disabled={loading}
            startIcon={<PersonAdd />}
            onClick={() => router.push('/register')}
            sx={{ mb: 2, py: 1.5 }}
          >
            Registrar Administrador
          </Button>
        </Box>

        <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            <strong>Credenciales de prueba ya cargadas</strong>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}