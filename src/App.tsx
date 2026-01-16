import { BrowserRouter } from 'react-router-dom';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';
import { useAuth } from './hooks/useAuth';
import { CarreraProvider } from './hooks/useCarrera';

function App() {
  const { user, loading, error, login, logout, sendOtp, verifyOtp } = useAuth();

  if (loading) {
    return (
      <div style={styles.loading}>
        <h2>Cargando...</h2>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {!user ? (
        <LoginForm
          onLogin={login}
          onSendOtp={sendOtp}
          onVerifyOtp={verifyOtp}
          error={error}
        />
      ) : (
        <CarreraProvider>
          <Dashboard user={user} onLogout={logout} />
        </CarreraProvider>
      )}
    </BrowserRouter>
  );
}

const styles = {
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
};

export default App;
