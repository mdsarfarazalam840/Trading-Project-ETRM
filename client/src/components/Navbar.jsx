import React from 'react';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <div className="navbar-brand">
                        <h1 className="navbar-title">Trading Migration System</h1>
                        <p className="navbar-subtitle">ETRM Integration Platform</p>
                    </div>

                    <div className="navbar-menu">
                        <a href="#dashboard" className="nav-link">
                            Dashboard
                        </a>
                        <a href="#migration-flow" className="nav-link">
                            Migration Flow
                        </a>
                        <a href="#mappings" className="nav-link">
                            Mappings
                        </a>
                        <a href="#audit" className="nav-link">
                            Audit Trail
                        </a>
                        <button
                            className="theme-toggle"
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                        >
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
