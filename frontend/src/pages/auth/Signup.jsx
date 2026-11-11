import Navbar from "../../components/Navbar";
import AuthLayout from "../../components/auth/AuthLayout";
import SignupForm from "../../components/auth/SignupForm";

function Signup() {
  return (
    <>
      <Navbar />
      <AuthLayout isSignup={true}>
        <SignupForm />
      </AuthLayout>
    </>
  );
}

export default Signup;