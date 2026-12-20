import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Layers,
  GraduationCap,
  History,
} from 'lucide-react';

const navItems = [
  { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Quiz', path: '/generator', icon: Sparkles },
  { label: 'Cards', path: '/flashcards', icon: Layers },
  { label: 'Test', path: '/practice', icon: GraduationCap },
  { label: 'History', path: '/history', icon: History },
];

const BottomNav = () => {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.2rem',
              padding: '0.35rem 0.65rem',
              borderRadius: '12px',
              minWidth: '58px',
              textDecoration: 'none',
              color: isActive ? '#4f46e5' : '#64748b',
              background: isActive ? 'rgba(79, 70, 229, 0.1)' : 'transparent',
              fontWeight: isActive ? 700 : 500,
              fontSize: '0.7rem',
              transition: 'all 0.18s ease',
            })}
          >
            <Icon size={21} strokeWidth={2.2} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default BottomNav;
