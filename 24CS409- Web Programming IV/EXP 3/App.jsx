
import { useState } from "react";
import axios from "axios";
import Dashboard from "./components/dashboard/Dashboard";
import {
  Wallet,
  TrendingUp,
  Calculator,
  ChartNoAxesCombined,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail
} from "lucide-react";
import "./App.css";

const slides = [
  {
    label: "SMART LOAN MANAGEMENT",
    title: "Manage Loans.\nSimplify Finance.",
    description:
      "Organise your lending and borrowing activities in one place. Keep every financial record clear and accessible.",
    icon: Wallet,
    features: ["Loan Records", "Contact Management", "Financial Organisation"]
  },
  {
    label: "INTELLIGENT INTEREST TRACKING",
    title: "Calculate Interest.\nStay in Control.",
    description:
      "Track monthly and yearly interest with simple calculations. Monitor outstanding amounts and payment schedules.",
    icon: Calculator,
    features: ["Monthly Interest", "Yearly Interest", "Interest Tracking"]
  },
  {
    label: "PAYMENT & FINANCIAL INSIGHTS",
    title: "Track Payments.\nSee the Bigger Picture.",
    description:
      "Monitor payments, outstanding balances and financial performance through a centralised dashboard.",
    icon: ChartNoAxesCombined,
    features: ["Payment Tracking", "Financial Analytics", "Clear Reports"]
  }
];

function App() {
  const [page, setPage] = useState("welcome");
  const [slide, setSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [fullName, setFullName] = useState("");
const [accountType, setAccountType] = useState("individual");
const [confirmPassword, setConfirmPassword] = useState("");
const [registerError, setRegisterError] = useState("");
const [registerSuccess, setRegisterSuccess] = useState("");
const [registerLoading, setRegisterLoading] = useState(false);

  const nextSlide = () => {
    if (slide < slides.length - 1) {
      setSlide(slide + 1);
    }
  };

  const previousSlide = () => {
    if (slide > 0) {
      setSlide(slide - 1);
    }
  };

  
const handleLogin = async (e) => {
  e.preventDefault();

  setLoginError("");
  setIsLoading(true);

  try {
    const response = await axios.post(
      "http://localhost:5000/api/auth/login",
      {
        email: email.trim(),
        password: password,
      }
    );

    if (response.data.success) {
      localStorage.setItem("smartinterestx_token", response.data.token);
      localStorage.setItem(
        "smartinterestx_user",
        JSON.stringify(response.data.user)
      );

      setLoggedInUser(response.data.user);
      setPage("dashboard");
    }
  } catch (error) {
    setLoginError(
      error.response?.data?.message ||
      "Unable to connect to the server. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
};
const handleRegister = async (e) => {
  e.preventDefault();

  setRegisterError("");
  setRegisterSuccess("");

  if (password.length < 8) {
    setRegisterError("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirmPassword) {
    setRegisterError("Passwords do not match.");
    return;
  }

  setRegisterLoading(true);

  try {
    const response = await axios.post(
      "http://localhost:5000/api/auth/register",
      {
        fullName,
        email,
        password,
        accountType
      }
    );

    if (response.data.success) {
      setRegisterSuccess("Account created successfully! Please sign in.");

      setPassword("");
      setConfirmPassword("");
      setFullName("");

      setTimeout(() => {
        setRegisterSuccess("");
        setPage("login");
      }, 1500);
    }
  } catch (error) {
    setRegisterError(
      error.response?.data?.message ||
      "Registration failed. Please try again."
    );
  } finally {
    setRegisterLoading(false);
  }
};

  const ActiveIcon = slides[slide].icon;


if (page === "dashboard") {
  const handleLogout = () => {
    localStorage.removeItem("smartinterestx_token");
    localStorage.removeItem("smartinterestx_user");

    setLoggedInUser(null);
    setEmail("");
    setPassword("");
    setPage("welcome");
  };

  return (
    <Dashboard
      user={loggedInUser}
      onLogout={handleLogout}
    />
  );
}


if (page === "register") {
  return (
    <div className="login-page">
      <header className="login-header">
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={25} />
          </div>
          <span>SmartInterest<span className="brand-x">X</span></span>
        </div>

        <button
          className="back-welcome"
          onClick={() => setPage("login")}
        >
          <ArrowLeft size={16} /> Back to Sign In
        </button>
      </header>

      <main className="login-container">
        <section className="login-visual">
          <div className="visual-content">
            <span className="visual-tag">
              JOIN SMARTINTERESTX
            </span>

            <h1>Take control of your finances.</h1>

            <p>
              Create your personal or business workspace
              and manage loans, interest and payments
              in one place.
            </p>
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-card">
            <div className="welcome-icon">
              <Wallet size={25} />
            </div>

            <p className="welcome-label">GET STARTED</p>
            <h2>Create your account</h2>

            <p className="form-description">
              Enter your details to set up your workspace.
            </p>

            <form onSubmit={handleRegister}>
              <label>Full Name</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label>Account Type</label>
              <div className="input-wrapper">
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  required
                >
                  <option value="individual">Individual</option>
                  <option value="business">Business</option>
                </select>
              </div>

              <label>Password</label>
              <div className="input-wrapper">
                <LockKeyhole size={18} />
                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <label>Confirm Password</label>
              <div className="input-wrapper">
                <LockKeyhole size={18} />
                <input
                  type="password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              {registerError && (
                <p style={{ color: "#dc2626", fontSize: "14px" }}>
                  {registerError}
                </p>
              )}

              {registerSuccess && (
                <p style={{ color: "#15803d", fontSize: "14px" }}>
                  {registerSuccess}
                </p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={registerLoading}
              >
                {registerLoading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="register-text">
              Already have an account?{" "}
              <a href="#login" onClick={(e) => {
                e.preventDefault();
                setPage("login");
              }}>
                Sign In
              </a>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}



  if (page === "welcome") {
    return (
      <div className="welcome-page">
        <header className="welcome-header">
          <div className="brand">
            <div className="brand-icon"><Wallet size={24} /></div>
            <span>SmartInterest<span className="brand-x">X</span></span>
          </div>
          <button className="welcome-login" onClick={() => setPage("login")}>
            Sign In <ArrowRight size={16} />
          </button>
        </header>

        <main className="welcome-main">
          <section className="welcome-content" key={slide}>
            <div className="slide-label">
              <span className="slide-label-dot"></span>
              {slides[slide].label}
            </div>

            <h1>
              {slides[slide].title.split("\n")[0]}
              <br />
              <span>{slides[slide].title.split("\n")[1]}</span>
            </h1>

            <p className="welcome-description">
              {slides[slide].description}
            </p>

            <div className="welcome-features">
              {slides[slide].features.map((feature) => (
                <div className="welcome-feature" key={feature}>
                  <ShieldCheck size={17} />
                  {feature}
                </div>
              ))}
            </div>

            <div className="slide-controls">
              <button
                className="slide-arrow"
                onClick={previousSlide}
                disabled={slide === 0}
                aria-label="Previous slide"
              >
                <ArrowLeft size={19} />
              </button>

              <div className="slide-dots">
                {slides.map((item, index) => (
                  <button
                    key={item.label}
                    className={`slide-dot ${slide === index ? "active" : ""}`}
                    onClick={() => setSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>

              {slide < slides.length - 1 ? (
                <button className="slide-next" onClick={nextSlide}>
                  Next <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  className="slide-next"
                  onClick={() => setPage("login")}
                >
                  Get Started <ArrowRight size={18} />
                </button>
              )}
            </div>

            <div className="slide-count">
              0{slide + 1} <span>/ 0{slides.length}</span>
            </div>
          </section>

          <section className="welcome-visual" key={`visual-${slide}`}>
            <div className="visual-orbit orbit-one"></div>
            <div className="visual-orbit orbit-two"></div>

            <div className="visual-main-card">
              <div className="visual-card-top">
                <div className="visual-card-logo">
                  <Wallet size={22} />
                </div>
                <span>SMARTINTERESTX</span>
              </div>

              <div className="visual-icon-area">
                <div className="visual-icon-circle">
                  <ActiveIcon size={62} strokeWidth={1.5} />
                </div>
              </div>

              <div className="visual-card-bottom">
                <span>YOUR FINANCIAL CONTROL CENTRE</span>
                <strong>{slides[slide].label}</strong>
              </div>
            </div>

            <div className="floating-card floating-top">
              <TrendingUp size={21} />
              <div>
                <strong>Smart Tracking</strong>
                <span>Stay organised</span>
              </div>
            </div>

            <div className="floating-card floating-bottom">
              <Calculator size={21} />
              <div>
                <strong>Simple Interest</strong>
                <span>Easy calculations</span>
              </div>
            </div>
          </section>
        </main>

        <footer className="welcome-footer">
          <span>© 2026 SmartInterestX</span>
          <span>Smarter Financial Management</span>
        </footer>
      </div>
    );
  }

  return (
    <div className="login-page">
      <header className="login-header">
        <div className="brand">
          <div className="brand-icon"><Wallet size={25} /></div>
          <span>SmartInterest<span className="brand-x">X</span></span>
        </div>
        <button className="back-welcome" onClick={() => setPage("welcome")}>
          <ArrowLeft size={16} /> Back to Welcome
        </button>
      </header>

      <main className="login-container">
        <section className="login-visual">
          <div className="visual-content">
            <span className="visual-tag">SMART FINANCIAL MANAGEMENT</span>
            <h1>Manage your money.<br />Stay ahead.</h1>
            <p>
              Track loans, calculate interest, monitor payments
              and manage your financial commitments in one place.
            </p>
            <div className="visual-stats">
              <div><strong>Smart</strong><span>Loan Tracking</span></div>
              <div><strong>Simple</strong><span>Interest Calculation</span></div>
              <div><strong>Secure</strong><span>Financial Records</span></div>
            </div>
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-card">
            <div className="welcome-icon"><LockKeyhole size={25} /></div>
            <p className="welcome-label">WELCOME BACK</p>
            <h2>Sign in to your account</h2>
            <p className="form-description">
              Enter your details to access your SmartInterestX workspace.
            </p>

            <form onSubmit={handleLogin}>
              <label htmlFor="email">Email address</label>
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="password-label">
                <label htmlFor="password">Password</label>
                <a href="#forgot">Forgot password?</a>
              </div>

              <div className="input-wrapper">
                <LockKeyhole size={18} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <label className="remember-option">
                <input type="checkbox" />
                Remember me
              </label>

             {loginError && (
  <p style={{ color: "#dc2626", fontSize: "14px", marginBottom: "12px" }}>
    {loginError}
  </p>
)}

<button
  type="submit"
  className="login-button"
  disabled={isLoading}
>
  {isLoading ? "Signing in..." : "Sign In"}
  {!isLoading && <span>→</span>}
</button>
            </form>

            <p className="register-text">
              Don't have an account? <a
  href="#register"
  onClick={(e) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");
    setPassword("");
    setConfirmPassword("");
    setPage("register");
  }}
>
  Create an account
</a>
            </p>

            <div className="security-note">
              <LockKeyhole size={14} />
              Your financial information is protected.
            </div>
          </div>
        </section>
      </main>

      <footer className="login-footer">
        © 2026 SmartInterestX. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
