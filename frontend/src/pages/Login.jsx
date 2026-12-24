import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as auth from '../services/authService';
import { Form } from '../components/common/ui';
const Shell = ({ title, children }) => (
  <div className="grid min-h-screen place-items-center p-4"><div className="card w-full max-w-sm space-y-4">
    <h1 className="text-2xl font-extrabold">{title}</h1>{children}</div></div>
);
const email = { name: 'email', label: 'Email', type: 'email' };
export function Login() {
  const { signIn } = useAuth();
  return (<Shell title="Log in">
    <Form fields={[email, { name: 'password', label: 'Password', type: 'password' }]} submit={(d) => signIn(auth.login, d)} label="Log in" />
    <p><Link to="/register" className="text-teal-600">Create account</Link> | <Link to="/forgot-password" className="text-teal-600">Forgot password?</Link></p>
  </Shell>);
}
export function Register() {
  const { signIn } = useAuth();
  return (<Shell title="Create account">
    <Form fields={[{ name: 'name', label: 'Name' }, email, { name: 'password', label: 'Password (8+ characters)', type: 'password', min: 8 }]}
      submit={(d) => signIn(auth.register, d)} label="Register" />
    <Link to="/login" className="text-teal-600">I already have an account</Link>
  </Shell>);
}
export const Forgot = () => (
  <Shell title="Forgot password"><p>Password reset is not available yet. The server has no reset endpoint.</p>
    <Link to="/login" className="text-teal-600">Back to log in</Link></Shell>
);
