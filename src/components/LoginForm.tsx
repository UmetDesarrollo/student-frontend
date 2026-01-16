import { useState, type FormEvent } from 'react';

type LoginMode = 'login' | 'guest';
type GuestStep = 'email' | 'otp';

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSendOtp?: (email: string) => Promise<void>;
  onVerifyOtp?: (email: string, otp: string) => Promise<void>;
  error: string | null;
}

function LoginForm({ onLogin, onSendOtp, onVerifyOtp, error }: LoginFormProps) {
  // Login normal
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Modo invitado
  const [mode, setMode] = useState<LoginMode>('login');
  const [guestStep, setGuestStep] = useState<GuestStep>('email');
  const [guestEmail, setGuestEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [guestError, setGuestError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin(email, password);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!guestEmail) return;

    setSendingOtp(true);
    setGuestError(null);

    try {
      if (onSendOtp) {
        await onSendOtp(guestEmail);
      } else {
        // Simulación para desarrollo
        await new Promise((resolve) => setTimeout(resolve, 1500));
        console.log('OTP enviado a:', guestEmail);
      }
      setGuestStep('otp');
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Error al enviar el código');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!otp) return;

    setVerifyingOtp(true);
    setGuestError(null);

    try {
      if (onVerifyOtp) {
        await onVerifyOtp(guestEmail, otp);
      } else {
        // Simulación para desarrollo
        await new Promise((resolve) => setTimeout(resolve, 1500));
        console.log('OTP verificado:', otp);
        alert('OTP verificado correctamente (simulación)');
      }
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Código inválido');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleBackToLogin = () => {
    setMode('login');
    setGuestStep('email');
    setGuestEmail('');
    setOtp('');
    setGuestError(null);
  };

  const handleResendOtp = () => {
    setGuestStep('email');
    setOtp('');
  };

  // Renderizar formulario de invitado
  if (mode === 'guest') {
    return (
      <div style={styles.container}>
        <div style={styles.form}>
          <h2 style={styles.title}>Ingresar como Invitado</h2>

          {guestStep === 'email' ? (
            <form onSubmit={handleSendOtp}>
              <p style={styles.subtitle}>
                Ingresa tu correo electrónico y te enviaremos un código de verificación.
              </p>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Correo electrónico</label>
                <input
                  type="email"
                  placeholder="tu@correo.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  required
                  style={styles.input}
                  disabled={sendingOtp}
                  autoFocus
                />
              </div>

              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...styles.buttonPrimary,
                  ...(sendingOtp ? styles.buttonDisabled : {}),
                }}
                disabled={sendingOtp || !guestEmail}
              >
                {sendingOtp ? 'Enviando código...' : 'Enviar código OTP'}
              </button>

              {guestError && <div style={styles.error}>{guestError}</div>}

              <button
                type="button"
                onClick={handleBackToLogin}
                style={styles.linkButton}
                disabled={sendingOtp}
              >
                Volver al inicio de sesión
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <p style={styles.subtitle}>
                Hemos enviado un código de 6 dígitos a <strong>{guestEmail}</strong>
              </p>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Código de verificación</label>
                <input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  style={{ ...styles.input, ...styles.otpInput }}
                  disabled={verifyingOtp}
                  autoFocus
                  maxLength={6}
                />
              </div>

              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...styles.buttonPrimary,
                  ...(verifyingOtp ? styles.buttonDisabled : {}),
                }}
                disabled={verifyingOtp || otp.length !== 6}
              >
                {verifyingOtp ? 'Verificando...' : 'Verificar código'}
              </button>

              {guestError && <div style={styles.error}>{guestError}</div>}

              <div style={styles.otpActions}>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  style={styles.linkButton}
                  disabled={verifyingOtp}
                >
                  Cambiar correo
                </button>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  style={styles.linkButton}
                  disabled={verifyingOtp || sendingOtp}
                >
                  {sendingOtp ? 'Enviando...' : 'Reenviar código'}
                </button>
              </div>

              <button
                type="button"
                onClick={handleBackToLogin}
                style={{ ...styles.linkButton, marginTop: '1rem' }}
                disabled={verifyingOtp}
              >
                Volver al inicio de sesión
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Renderizar formulario de login normal
  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Iniciar Sesión</h2>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Email</label>
          <input
            type="email"
            placeholder="usuario@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
            disabled={loading}
          />
        </div>

        <div style={styles.inputGroup}>
          <label style={styles.label}>Contraseña</label>
          <div style={styles.passwordContainer}>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ ...styles.input, paddingRight: '2.5rem' }}
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
              disabled={loading}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          style={{
            ...styles.button,
            ...styles.buttonPrimary,
            ...(loading ? styles.buttonDisabled : {}),
          }}
          disabled={loading}
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </button>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.divider}>
          <span style={styles.dividerText}>o</span>
        </div>

        <button
          type="button"
          onClick={() => setMode('guest')}
          style={{ ...styles.button, ...styles.buttonSecondary }}
          disabled={loading}
        >
          Ingresar como invitado
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '400px',
  },
  title: {
    marginTop: 0,
    marginBottom: '1.5rem',
    textAlign: 'center' as const,
    color: '#333',
  },
  subtitle: {
    marginTop: 0,
    marginBottom: '1.5rem',
    textAlign: 'center' as const,
    color: '#666',
    fontSize: '0.9rem',
    lineHeight: 1.5,
  },
  inputGroup: {
    marginBottom: '1rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#555',
    fontSize: '0.9rem',
  },
  passwordContainer: {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box' as const,
  },
  otpInput: {
    textAlign: 'center' as const,
    letterSpacing: '0.5rem',
    fontSize: '1.5rem',
    fontWeight: 'bold' as const,
  },
  eyeButton: {
    position: 'absolute' as const,
    right: '10px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#666',
    transition: 'color 0.2s',
    outline: 'none',
  },
  button: {
    width: '100%',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '0.5rem',
    transition: 'background-color 0.2s',
  },
  buttonPrimary: {
    backgroundColor: '#007bff',
    color: 'white',
  },
  buttonSecondary: {
    backgroundColor: 'white',
    color: '#007bff',
    border: '1px solid #007bff',
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
    cursor: 'not-allowed',
    border: 'none',
    color: 'white',
  },
  error: {
    marginTop: '1rem',
    padding: '0.75rem',
    backgroundColor: '#f8d7da',
    color: '#721c24',
    border: '1px solid #f5c6cb',
    borderRadius: '4px',
    fontSize: '0.9rem',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    margin: '1.5rem 0',
  },
  dividerText: {
    flex: 1,
    textAlign: 'center' as const,
    color: '#999',
    fontSize: '0.9rem',
    position: 'relative' as const,
  },
  linkButton: {
    display: 'block',
    width: '100%',
    marginTop: '1rem',
    padding: '0.5rem',
    background: 'none',
    border: 'none',
    color: '#007bff',
    fontSize: '0.9rem',
    cursor: 'pointer',
    textAlign: 'center' as const,
    textDecoration: 'underline',
  },
  otpActions: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '0.5rem',
  },
};

export default LoginForm;
