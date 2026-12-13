import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { loginSchema, registerSchema, validate } from '../lib/schemas';
import { useStore } from '../store/useStore';

type Mode = 'login' | 'register';

export default function LoginView() {
  const [mode, setMode] = useState<Mode>('login');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const login = useStore((s) => s.login);
  const register = useStore((s) => s.register);
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/feed';

  function switchMode(next: Mode) {
    setMode(next);
    setErrors({});
    setFormError('');
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError('');
    const raw = Object.fromEntries(new FormData(e.currentTarget));

    if (mode === 'login') {
      const parsed = validate(loginSchema, raw);
      if (!parsed.ok) return setErrors(parsed.errors);
      setErrors({});
      if (await login(parsed.data.username, parsed.data.password)) navigate(from, { replace: true });
      else setFormError('Invalid username or password.');
    } else {
      const parsed = validate(registerSchema, raw);
      if (!parsed.ok) return setErrors(parsed.errors);
      setErrors({});
      const error = await register(parsed.data);
      if (error) setFormError(error);
      else navigate('/feed', { replace: true });
    }
  }

  return (
    <div className="login-bg">
      <div className="login-box">
        <div className="box-header">
          <h1>{mode === 'login' ? 'Welcome back!' : 'Create your account'}</h1>
        </div>

        <form key={mode} onSubmit={onSubmit} noValidate>
          {mode === 'register' && (
            <>
              <FormField label="First name" name="firstName" error={errors.firstName} />
              <FormField label="Last name" name="lastName" error={errors.lastName} />
              <FormField label="E-mail" name="email" type="email" error={errors.email} />
            </>
          )}
          <FormField label="Username" name="username" autoComplete="username" error={errors.username} />
          <FormField
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            error={errors.password}
          />
          {formError && <p className="error" role="alert">{formError}</p>}
          <button type="submit" className="login-button">{mode === 'login' ? 'Log In' : 'Sign Up'}</button>
        </form>

        <div className="box-footer">
          {mode === 'login' ? (
            <>
              <p>Don&apos;t have an account? <button className="link-button" onClick={() => switchMode('register')}>Sign Up Now!</button></p>
              <p className="muted">Demo account: fanyn / heslo123</p>
            </>
          ) : (
            <p>Already registered? <button className="link-button" onClick={() => switchMode('login')}>Log In</button></p>
          )}
        </div>
      </div>
    </div>
  );
}
