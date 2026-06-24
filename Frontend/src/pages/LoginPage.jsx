import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import useAuth from '../hooks/useAuth';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { ROUTES } from '../utils/constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values) {
  const errors = {};
  if (!values.email.trim()) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(values.email)) {
    errors.email = 'Enter a valid email address';
  }
  if (!values.password) {
    errors.password = 'Password is required';
  }
  return errors;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    const validation = validateForm({ email, password });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        'Invalid email or password. Please try again.';
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-start justify-center bg-white px-4 pt-24">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Avante.AI
          </h1>
          <p className="mt-2 text-foreground-muted text-sm">
            Compliance Assistant
          </p>
        </div>

        {/* Card */}
        <div className="border border-border rounded-md p-8 bg-white">
          <h2 className="text-xl font-medium text-foreground mb-6">Sign in</h2>

          {apiError && (
            <Alert
              variant="error"
              message={apiError}
              onDismiss={() => setApiError('')}
              className="mb-6"
            />
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <FormField
              label="Email"
              id="login-email"
              required
              error={errors.email}
            >
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                aria-required="true"
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                className="w-full"
                disabled={submitting}
              />
            </FormField>

            <FormField
              label="Password"
              id="login-password"
              required
              error={errors.password}
            >
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-required="true"
                aria-invalid={errors.password ? 'true' : undefined}
                aria-describedby={
                  errors.password ? 'login-password-error' : undefined
                }
                className="w-full"
                disabled={submitting}
              />
            </FormField>

            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              className="w-full"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-6 rounded-md bg-gray-50 border border-border px-4 py-3">
            <p className="text-xs text-foreground-muted">
              <span className="font-medium text-foreground">Demo:</span>{' '}
              admin@avante.ai / Admin123!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

LoginPage.propTypes = {};
