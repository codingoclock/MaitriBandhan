import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, Heart, MapPin, BookOpen, MessageCircle, CalendarDays } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', icon: Home, labelKey: 'nav_home' },
  { href: '/journey', icon: Heart, labelKey: 'nav_journey' },
  { href: '/nearby-care', icon: MapPin, labelKey: 'nav_nearby' },
  { href: '/chat', icon: MessageCircle, labelKey: 'nav_chat' },
  { href: '/calendar', icon: CalendarDays, labelKey: 'nav_calendar' },
  { href: '/pregnancy-guide', icon: BookOpen, labelKey: 'nav_guide' },
];

export default function MobileNav() {
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-border shadow-lg">
      <div className="flex items-center justify-around px-1 py-1.5">
        {NAV_ITEMS.map(item => {
          const active = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all min-w-0 ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                active ? 'bg-primary/10' : ''
              }`}>
                <item.icon size={18} />
              </div>
              <span
                className="text-[9px] font-medium leading-tight text-center truncate max-w-[48px]"
                style={{ fontFamily: "'Hind', sans-serif" }}
              >
                {t(item.labelKey).split(' ')[0]}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
