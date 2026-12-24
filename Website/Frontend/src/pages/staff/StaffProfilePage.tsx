
import { ArrowLeft, Coffee, LogOut, ShieldCheck, UserRound, Mail, BriefcaseBusiness } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import "./StaffProfilePage.css";

export default function StaffProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="staff-profile-page">
      <header className="staff-profile-header">
        <Link to="/staff/dashboard" className="staff-profile-brand">
          <span className="staff-profile-brand-icon">
            <Coffee size={23} />
          </span>
          <span>
            <strong>CAFE HOUSE</strong>
            <small>STAFF WORKSPACE</small>
          </span>
        </Link>

        <Link to="/staff/dashboard" className="staff-profile-back">
          <ArrowLeft size={16} />
          Dashboard
        </Link>
      </header>

      <section className="staff-profile-container">
        <div className="staff-profile-heading">
          <span>ACCOUNT SETTINGS</span>
          <h1>My <em>Profile</em></h1>
          <p>View your account information and manage your session.</p>
        </div>

        <article className="staff-profile-card">
          <div className="staff-profile-avatar">
            <UserRound size={38} />
          </div>

          <h2>{user?.full_name || "Staff Member"}</h2>
          <span className="staff-profile-role">
            <ShieldCheck size={14} />
            Staff Member
          </span>

          <div className="staff-profile-divider" />

          <div className="staff-profile-details">
            <div className="staff-profile-detail">
              <span className="staff-profile-detail-icon">
                <UserRound size={18} />
              </span>
              <div>
                <small>FULL NAME</small>
                <strong>{user?.full_name || "Not available"}</strong>
              </div>
            </div>

            <div className="staff-profile-detail">
              <span className="staff-profile-detail-icon">
                <Mail size={18} />
              </span>
              <div>
                <small>EMAIL ADDRESS</small>
                <strong>{user?.email || "Not available"}</strong>
              </div>
            </div>

            <div className="staff-profile-detail">
              <span className="staff-profile-detail-icon">
                <BriefcaseBusiness size={18} />
              </span>
              <div>
                <small>ACCOUNT ROLE</small>
                <strong>{user?.role || "Staff"}</strong>
              </div>
            </div>

            <div className="staff-profile-detail">
              <span className="staff-profile-detail-icon">
                <ShieldCheck size={18} />
              </span>
              <div>
                <small>ACCOUNT STATUS</small>
                <strong className="staff-profile-active">
                  {user?.is_active ? "Active" : "Inactive"}
                </strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="staff-profile-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </article>

        <footer className="staff-profile-footer">
          CAFE HOUSE · STAFF ACCOUNT
        </footer>
      </section>
    </main>
  );
}
