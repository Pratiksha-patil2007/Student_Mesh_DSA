 import Navbar from "../../components/Navbar";
import AuthLayout from "../../components/auth/AuthLayout";
import LoginForm from "../../components/auth/LoginForm";

function Login() {
  return (
    <>
      <Navbar />
      <AuthLayout isSignup={false}>
        <LoginForm />
      </AuthLayout>
    </>
  );
}

export default Login;