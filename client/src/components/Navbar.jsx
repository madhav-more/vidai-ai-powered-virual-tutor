import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaChalkboardTeacher, FaUserGraduate } from "react-icons/fa";
import { motion } from "framer-motion";

export default function Navbar() {
  const { user, logout } = useAuth();

  const navLinks = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/lesson", label: "Teacher", icon: <FaChalkboardTeacher /> },
    { path: "/tutor-one", label: "1:1 Tutor", icon: <FaUserGraduate /> },
    { path: "/tutor", label: "Doubt Helper", icon: <FaUserGraduate className="opacity-50" /> },
  ];

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="sticky top-0 z-50 backdrop-blur-2xl"
    >
      <nav className="relative flex items-center justify-between px-6 py-3 border-b border-white/10 bg-gradient-to-r from-[#020617]/80 via-[#001f3f]/60 to-[#0f172a]/70 shadow-[0_0_25px_rgba(59,130,246,0.25)]">
        {/* Logo */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 font-extrabold text-2xl tracking-wide"
        >
          <Link to="/" className="flex items-center gap-2 select-none">
            <span className="bg-gradient-to-r from-[#60a5fa] via-[#a855f7] to-[#f472b6] bg-clip-text text-transparent drop-shadow-lg">
              Vid
            </span>
            <span className="bg-gradient-to-r from-[#fbbf24] to-[#f472b6] bg-clip-text text-transparent">
              AI
            </span>
          </Link>
        </motion.div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/90">
          {navLinks.map((link, index) => (
            <motion.div key={index} whileHover={{ y: -2 }} className="relative group">
              <Link
                to={link.path}
                className="flex items-center gap-1 transition-all duration-300"
              >
                {link.icon && <span className="text-accent text-lg">{link.icon}</span>}
                <span>{link.label}</span>
              </Link>
              <motion.span
                className="absolute bottom-0 left-0 w-0 h-[2px] bg-gradient-to-r from-[#3b82f6] to-[#9333ea] group-hover:w-full transition-all duration-500 rounded-full"
                layoutId="underline"
              />
            </motion.div>
          ))}
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm hidden sm:inline text-white/80">Hi, {user.name}</span>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={logout}
                className="relative px-4 py-1.5 rounded-lg text-sm bg-white/10 hover:bg-white/20 transition-all overflow-hidden"
              >
                Logout
              </motion.button>
            </>
          ) : (
            <>
              <motion.div whileHover={{ scale: 1.1 }}>
                <Link
                  to="/login"
                  className="px-4 py-1.5 rounded-lg text-sm bg-white/10 hover:bg-white/20 transition-all"
                >
                  Login
                </Link>
              </motion.div>

              {/* Animated “Sign Up” button with orbiting border animation */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="relative inline-block rounded-lg p-[1px] bg-gradient-to-r from-[#3b82f6] via-[#9333ea] to-[#f472b6] animate-border-spin"
              >
                <div className="relative bg-black/40 rounded-lg overflow-hidden">
                  <Link
                    to="/signup"
                    className="block px-5 py-1.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#3b82f6] to-[#9333ea] hover:opacity-90 transition-all"
                  >
                    Sign Up
                  </Link>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
