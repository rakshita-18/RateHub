import { useState } from "react";
import {
    Star,
    LogOut,
    Menu,
    X,
    CircleUserRound,
    Lock
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../Dashboard.css";

function DashboardLayout({
    children,
    items,
    active,
    setActive,
    title
}) {

    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const selectPage = (page) => {
        setActive(page);
        setSidebarOpen(false);
    };

    return (
        <div className="dashboard-layout">

            <aside className={
                `sidebar ${sidebarOpen ? "sidebar-open" : ""}`
            }>

                <div className="sidebar-brand">
                    <Star fill="#fbbf24" color="#fbbf24" />
                    RateHub

                    <button
                        className="mobile-close"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close menu"
                    >
                        <X />
                    </button>
                </div>

                <p className="sidebar-label">
                    MAIN MENU
                </p>

                <nav className="sidebar-nav">

                    {items.map((item) => {

                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                className={
                                    active === item.id
                                        ? "nav-item active"
                                        : "nav-item"
                                }
                                onClick={() => selectPage(item.id)}
                            >
                                <Icon size={20} />
                                {item.label}
                            </button>
                        );
                    })}

                    <button
                        className={
                            active === "password"
                                ? "nav-item active"
                                : "nav-item"
                        }
                        onClick={() => selectPage("password")}
                    >
                        <Lock size={20} />
                        Change Password
                    </button>

                </nav>

                <div className="sidebar-bottom">

                    <button
                        className="nav-item logout-btn"
                        onClick={logout}
                    >
                        <LogOut size={20} />
                        Logout
                    </button>

                    <p>RateHub © 2026</p>

                </div>

            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">

                    <button
                        className="mobile-menu"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open menu"
                    >
                        <Menu />
                    </button>

                    <h2>{title}</h2>

                    <div className="header-profile">

                        <CircleUserRound size={35} />

                        <div>
                            <strong>{user.name}</strong>
                            <small>{user.role}</small>
                        </div>

                    </div>

                </header>

                <section className="dashboard-content">
                    {children}
                </section>

            </main>

        </div>
    );
}

export default DashboardLayout;