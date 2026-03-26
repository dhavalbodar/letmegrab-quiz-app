import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';

const signupSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  email: Yup.string().email('Please enter a valid email address').required('Email is required'),
  password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  role: Yup.string().oneOf(['user', 'admin']).required('Role is required')
});

export default function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', role: 'user' },
    validationSchema: signupSchema,
    onSubmit: (values, { setFieldError, setSubmitting }) => {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      
      if (users.find(u => u.email === values.email)) {
        setFieldError('email', 'Account already exists. Please login.');
        setSubmitting(false);
        return;
      }

      const newUser = {
        id: Date.now().toString(),
        name: values.name,
        email: values.email,
        password: values.password, 
        role: values.role
      };

      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));

      setSubmitting(false);
      navigate('/login', { 
        state: { message: 'Signup successful! Please log in with your credentials.' } 
      });
    }
  });

  // Auto-redirect if already logged in
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/quiz'} replace />;
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-md overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-100 pb-6">
          <CardTitle className="text-center text-2xl font-bold text-gray-800">Create Account</CardTitle>
          <p className="text-center text-sm text-gray-500 mt-2">Join Quiz Application to test your knowledge</p>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              name="name"
              type="text"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && formik.errors.name}
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && formik.errors.email}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && formik.errors.password}
            />
            
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Account Type</label>
              <div className="flex gap-4 p-1 bg-gray-100 rounded-lg">
                <label className={`flex-1 flex items-center justify-center p-2 rounded-md cursor-pointer transition-colors ${formik.values.role === 'user' ? 'bg-white shadow-sm font-medium text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <input
                    type="radio"
                    name="role"
                    value="user"
                    className="sr-only"
                    onChange={formik.handleChange}
                    checked={formik.values.role === 'user'}
                  />
                  User
                </label>
                <label className={`flex-1 flex items-center justify-center p-2 rounded-md cursor-pointer transition-colors ${formik.values.role === 'admin' ? 'bg-white shadow-sm font-medium text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    className="sr-only"
                    onChange={formik.handleChange}
                    checked={formik.values.role === 'admin'}
                  />
                  Admin
                </label>
              </div>
            </div>

            <Button type="submit" className="w-full mt-6" disabled={formik.isSubmitting}>
              Create Account
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center border-t border-gray-100 pt-4 text-sm text-gray-500 bg-gray-50">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline ml-1 font-medium">
            Login
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
