import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { registerUser } from "../redux/slices/authSlice";

const RegisterPage = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state) => state.auth);

  const onSubmit = async (data) => {
    const res = await dispatch(registerUser(data));
    if (res.meta.requestStatus === "fulfilled") navigate("/");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10 bg-[#F1EAE0]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-luxe shadow-luxe p-8 md:p-10 w-full max-w-md"
      >
        <h1 className="font-display text-3xl text-primary text-center mb-2">Create Account</h1>
        <p className="text-center text-primary/50 text-sm mb-8">Join Luxe Bazaar for exclusive access</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            {...register("name", { required: "Name is required" })}
            className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          {errors.name && <p className="text-red-500 text-xs ml-2">{errors.name.message}</p>}

          <input
            type="email"
            placeholder="Email Address"
            {...register("email", { required: "Email is required" })}
            className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          {errors.email && <p className="text-red-500 text-xs ml-2">{errors.email.message}</p>}

          <input
            type="text"
            placeholder="Phone Number"
            {...register("phone")}
            className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
          />

          <input
            type="password"
            placeholder="Password"
            {...register("password", { required: "Password is required", minLength: { value: 6, message: "Minimum 6 characters" } })}
            className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          {errors.password && <p className="text-red-500 text-xs ml-2">{errors.password.message}</p>}

          <input
            type="password"
            placeholder="Confirm Password"
            {...register("confirmPassword", {
              required: "Please confirm password",
              validate: (val) => val === watch("password") || "Passwords do not match",
            })}
            className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          {errors.confirmPassword && <p className="text-red-500 text-xs ml-2">{errors.confirmPassword.message}</p>}

          <button disabled={isLoading} className="btn-luxe w-full mt-2">
            {isLoading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="text-center text-sm text-primary/60 mt-6">
          Already have an account? <Link to="/login" className="text-secondary font-medium">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
