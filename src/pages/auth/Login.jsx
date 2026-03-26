import { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';

const loginSchema = Yup.object().shape({
  email: Yup.string().email('Please enter a valid email address').required('Email is required'),
  password: Yup.string().required('Password is required')
});

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [successMessage] = useState(location.state?.message || '');

  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema: loginSchema,
    onSubmit: (values, { setFieldError, setSubmitting }) => {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const userExists = users.find(u => u.email === values.email);
      
      if (!userExists) {
        setFieldError('email', 'Account not found. Please sign up to continue.');
        setSubmitting(false);
        return;
      }

      const foundUser = users.find(u => u.email === values.email && u.password === values.password);
      
      if (foundUser) {
        setSubmitting(false);
        const { ...userData } = foundUser;
        login(userData);
        if (userData.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/quiz');
        }
      } else {
        setFieldError('password', 'Incorrect password. Please try again.');
        setSubmitting(false);
      }
    }
  });

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/quiz'} replace />;
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">Welcome Back</CardTitle>
        </CardHeader>
        <CardContent>
          {successMessage && (
            <div className="mb-6 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md text-sm text-center font-medium">
              {successMessage}
            </div>
          )}
          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && formik.errors.email}
              autoComplete="email"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && formik.errors.password}
              autoComplete="current-password"
            />
            <Button type="submit" className="w-full" disabled={formik.isSubmitting}>
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/signup" className="text-blue-600 hover:underline ml-1 font-medium">
            Sign up
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
