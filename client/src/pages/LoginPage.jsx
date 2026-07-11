import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { loginUser } from "../redux/slices/authSlice";

const LoginPage = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state) => state.auth);

  const onSubmit = async (data) => {
    const res = await dispatch(loginUser(data));
    if (res.meta.requestStatus === "fulfilled") navigate("/");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-[#F1EAE0]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-luxe shadow-luxe p-8 md:p-10 w-full max-w-md"
      >
        <h1 className="font-display text-3xl text-primary text-center mb-2">Welcome Back</h1>
        <p className="text-center text-primary/50 text-sm mb-8">Login to continue your luxe journey</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email Address"
              {...register("email", { required: "Email is required" })}
              className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1 ml-2">{errors.email.message}</p>}
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              {...register("password", { required: "Password is required" })}
              className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1 ml-2">{errors.password.message}</p>}
          </div>

          <button disabled={isLoading} className="btn-luxe w-full mt-2">
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-sm text-primary/60 mt-6">
          Don't have an account? <Link to="/register" className="text-secondary font-medium">Register</Link>
        </p>

        <div className="mt-6 pt-6 border-t border-secondary/20 text-xs text-primary/40 text-center">
          Demo: admin@luxebazaar.com / admin123 · shubhangieee@gmail.com / customer123
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
