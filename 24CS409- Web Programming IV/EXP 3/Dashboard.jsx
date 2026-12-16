
import { useEffect, useState } from "react";
import Contact from "../contacts/Contact";
import Loan from "../loans/Loan";
import {
  LayoutDashboard,
  Users,
  HandCoins,
  Calculator,
  CreditCard,
  CalendarClock,
  ChartNoAxesCombined,
  Wallet,
  ShieldAlert,
  FolderOpen,
  Target,
  Receipt,
  Database,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  CircleUserRound,
  Clock,
  TrendingUp,
  Activity,
} from "lucide-react";

import "./Dashboard.css";


const navigation = [
  {
    heading: "MAIN MENU",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Contacts", icon: Users },
      { name: "Loans", icon: HandCoins },
      { name: "Interest Calculator", icon: Calculator },
      { name: "Payments", icon: CreditCard },
      { name: "Reminders", icon: CalendarClock },
    ],
  },
  {
    heading: "FINANCIAL MANAGEMENT",
    items: [
      { name: "Reports & Analytics", icon: ChartNoAxesCombined },
      { name: "Cash Flow", icon: Wallet },
      { name: "Risk Monitoring", icon: ShieldAlert },
      { name: "Documents", icon: FolderOpen },
      { name: "Financial Goals", icon: Target },
      { name: "Expenses", icon: Receipt },
      { name: "Backup & Recovery", icon: Database },
      { name: "Settings", icon: Settings },
    ],
  },
];


const API_URL = "http://localhost:5000/api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

function Dashboard({ user, onLogout }) {
  const [activeModule, setActiveModule] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [loanSummary, setLoanSummary] = useState({
    totalGiven: 0,
    totalTaken: 0,
    outstandingPrincipal: 0,
    interestReceivable: 0,
  });

  const firstName = user?.fullName?.trim().split(" ")[0] || "User";

  const accountLabel =
    user?.accountType === "business" ? "Business Account" : "Individual Account";

  const handleNavigation = (name) => {
    setActiveModule(name);
    setSidebarOpen(false);
  };

  const handleQuickAction = (name) => {
    handleNavigation(name);
  };

  // Load the user's loan records whenever the Dashboard becomes active.
  useEffect(() => {
    if (activeModule !== "Dashboard") return;

    const fetchLoanSummary = async () => {
      try {
        const token = localStorage.getItem("smartinterestx_token");
        if (!token) return;

        const response = await fetch(`${API_URL}/loans`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          throw new Error("Unable to load loan summary");
        }

        const data = await response.json();
        const loans = data.loans || [];
        const activeLoans = loans.filter(
          (loan) => String(loan.loanStatus || "active").toLowerCase() === "active"
        );

        const totalGiven = activeLoans
          .filter((loan) => loan.loanDirection === "given")
          .reduce((sum, loan) => sum + Number(loan.principalAmount || 0), 0);

        const totalTaken = activeLoans
          .filter((loan) => loan.loanDirection === "taken")
          .reduce((sum, loan) => sum + Number(loan.principalAmount || 0), 0);

        // Estimate one configured interest period for active loans given.
        const interestReceivable = activeLoans
          .filter((loan) => loan.loanDirection === "given")
          .reduce(
            (sum, loan) =>
              sum +
              (Number(loan.principalAmount || 0) * Number(loan.interestRate || 0)) / 100,
            0
          );

        setLoanSummary({
          totalGiven,
          totalTaken,
          outstandingPrincipal: totalGiven + totalTaken,
          interestReceivable,
        });
      } catch (error) {
        console.error("Dashboard loan summary:", error);
      }
    };

    fetchLoanSummary();
  }, [activeModule]);

  const summaryCards = [
    {
      title: "Total Loans Given",
      value: formatCurrency(loanSummary.totalGiven),
      description: "Active money lent to others",
      icon: ArrowUpRight,
      color: "blue",
    },
    {
      title: "Total Loans Taken",
      value: formatCurrency(loanSummary.totalTaken),
      description: "Active money borrowed",
      icon: ArrowDownLeft,
      color: "purple",
    },
    {
      title: "Outstanding Principal",
      value: formatCurrency(loanSummary.outstandingPrincipal),
      description: "Total active loan principal",
      icon: Wallet,
      color: "orange",
    },
    {
      title: "Interest Receivable",
      value: formatCurrency(loanSummary.interestReceivable),
      description: "Estimated for one interest period",
      icon: TrendingUp,
      color: "green",
    },
  ];

  return (
    <div className="si-dashboard">
      {sidebarOpen && (
        <div
          className="si-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`si-sidebar ${sidebarOpen ? "si-sidebar-open" : ""}`}>
        <div className="si-brand">
          <div className="si-brand-icon">
            <Wallet size={23} />
          </div>

          <div>
            <h2>SmartInterest<span>X</span></h2>
            <small>FINANCIAL MANAGEMENT</small>
          </div>

          <button
            className="si-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="si-workspace">
          <div className="si-workspace-icon">
            <CircleUserRound size={20} />
          </div>
          <div>
            <strong>{accountLabel}</strong>
            <span>{user?.fullName || "My Workspace"}</span>
          </div>
        </div>

        <nav className="si-navigation">
          {navigation.map((group) => (
            <div className="si-nav-group" key={group.heading}>
              <p className="si-nav-heading">{group.heading}</p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.name}
                    className={`si-nav-item ${
                      activeModule === item.name ? "active" : ""
                    }`}
                    onClick={() => handleNavigation(item.name)}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                    {activeModule === item.name && (
                      <span className="si-active-indicator" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="si-sidebar-bottom">
          <div className="si-help-card">
            <div className="si-help-icon">
              <ShieldAlert size={19} />
            </div>
            <strong>Your finances, organised.</strong>
            <p>Keep your lending and borrowing records in one place.</p>
          </div>

          <button className="si-logout-button" onClick={onLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="si-main">
        <header className="si-topbar">
          <div className="si-topbar-left">
            <button
              className="si-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="si-breadcrumb">Workspace /</span>
              <strong>{activeModule}</strong>
            </div>
          </div>

          <div className="si-topbar-right">
            <form
              className="si-search"
              onSubmit={(e) => {
                e.preventDefault();

                const search = searchText.trim().toLowerCase();
                if (!search) return;

                const isLoanSearch =
                  ["given", "taken"].includes(search) ||
                  (/^\d+$/.test(search) && search.length < 10);

                setActiveModule(isLoanSearch ? "Loans" : "Contacts");
                setSidebarOpen(false);
              }}
            >
              <button type="submit" aria-label="Search">
                <Search size={17} />
              </button>

              <input
                type="search"
                placeholder="Search contacts or loans..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </form>

            <button
              className="si-notification-button"
              title="Notifications"
              onClick={() => handleNavigation("Reminders")}
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="si-profile">
              <div className="si-avatar">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <div className="si-profile-info">
                <strong>{user?.fullName || "User"}</strong>
                <span>{accountLabel}</span>
              </div>
            </div>
          </div>
        </header>

        {activeModule === "Dashboard" ? (
          <div className="si-content">
            <section className="si-page-heading">
              <div>
                <p className="si-eyebrow">FINANCIAL OVERVIEW</p>
                <h1>Good day, {firstName}!</h1>
                <p>
                  Here's an overview of your financial activities and
                  commitments.
                </p>
              </div>

              <div className="si-date-label">
                <Clock size={16} />
                <span>{new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}</span>
              </div>
            </section>

            <section className="si-summary-grid">
              {summaryCards.map((card) => {
                const Icon = card.icon;

                return (
                  <article className="si-summary-card" key={card.title}>
                    <div className={`si-summary-icon ${card.color}`}>
                      <Icon size={21} />
                    </div>
                    <p>{card.title}</p>
                    <h2>{card.value}</h2>
                    <span>{card.description}</span>
                  </article>
                );
              })}
            </section>

            <section className="si-secondary-grid">
              <article className="si-panel si-chart-panel">
                <div className="si-panel-heading">
                  <div>
                    <h3>Financial Overview</h3>
                    <p>Lending and borrowing activity</p>
                  </div>
                  <span className="si-period-label">Monthly</span>
                </div>

                <div className="si-empty-chart">
                  <div className="si-empty-icon">
                    <ChartNoAxesCombined size={30} />
                  </div>
                  <strong>No financial activity yet</strong>
                  <p>
                    Your lending and borrowing chart will appear here
                    after you add your first loan.
                  </p>
                </div>
              </article>

              <article className="si-panel si-quick-panel">
                <div className="si-panel-heading">
                  <div>
                    <h3>Quick Actions</h3>
                    <p>Manage your financial records</p>
                  </div>
                  <Activity size={19} />
                </div>

                <div className="si-quick-actions">
                  <button onClick={() => handleQuickAction("Contacts")}>
                    <span className="si-quick-icon blue">
                      <Users size={19} />
                    </span>
                    <span>
                      <strong>Add Contact</strong>
                      <small>Manage people and businesses</small>
                    </span>
                    <ChevronRight size={17} />
                  </button>

                  <button onClick={() => handleQuickAction("Loans")}>
                    <span className="si-quick-icon green">
                      <HandCoins size={19} />
                    </span>
                    <span>
                      <strong>Create Loan</strong>
                      <small>Record money given or taken</small>
                    </span>
                    <ChevronRight size={17} />
                  </button>

                  <button onClick={() => handleQuickAction("Payments")}>
                    <span className="si-quick-icon purple">
                      <CreditCard size={19} />
                    </span>
                    <span>
                      <strong>Record Payment</strong>
                      <small>Track a loan repayment</small>
                    </span>
                    <ChevronRight size={17} />
                  </button>

                  <button onClick={() => handleQuickAction("Interest Calculator")}>
                    <span className="si-quick-icon orange">
                      <Calculator size={19} />
                    </span>
                    <span>
                      <strong>Calculate Interest</strong>
                      <small>Estimate interest amounts</small>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                </div>
              </article>
            </section>

            <section className="si-bottom-grid">
              <article className="si-panel">
                <div className="si-panel-heading">
                  <div>
                    <h3>Recent Transactions</h3>
                    <p>Your latest financial activities</p>
                  </div>
                  <button
                    className="si-text-link"
                    onClick={() => handleNavigation("Payments")}
                  >
                    View all <ChevronRight size={15} />
                  </button>
                </div>

                <div className="si-empty-state">
                  <div className="si-empty-icon">
                    <Receipt size={25} />
                  </div>
                  <strong>No transactions recorded</strong>
                  <p>Your loan and payment transactions will appear here.</p>
                </div>
              </article>

              <article className="si-panel">
                <div className="si-panel-heading">
                  <div>
                    <h3>Upcoming Payments</h3>
                    <p>Repayment schedule and due dates</p>
                  </div>
                  <button
                    className="si-text-link"
                    onClick={() => handleNavigation("Reminders")}
                  >
                    View all <ChevronRight size={15} />
                  </button>
                </div>

                <div className="si-empty-state">
                  <div className="si-empty-icon">
                    <CalendarClock size={25} />
                  </div>
                  <strong>No upcoming payments</strong>
                  <p>Payment reminders will appear here when loans are added.</p>
                </div>
              </article>
            </section>

            <footer className="si-footer">
              <span>© 2026 SmartInterestX</span>
              <span>Smarter Financial Management</span>
            </footer>
          </div>
          ) : activeModule === "Contacts" ? (
  <Contact initialSearch={searchText} />
) : activeModule === "Loans" ? (
  <Loan initialSearch={searchText} />
) : (
  <div className="si-content">
            <section className="si-module-placeholder">
              <div className="si-placeholder-icon">
                <Wallet size={30} />
              </div>
              <p className="si-eyebrow">SMARTINTERESTX MODULE</p>
              <h1>{activeModule}</h1>
              <p>
                This module is included in the application roadmap.
                We will implement its forms, database operations and
                functionality in the upcoming development phase.
              </p>
              <button
                className="si-primary-button"
                onClick={() => setActiveModule("Dashboard")}
              >
                <LayoutDashboard size={17} />
                Return to Dashboard
              </button>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
