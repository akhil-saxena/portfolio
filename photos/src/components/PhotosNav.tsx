import { AppBar } from '@akhil-saxena/design-system/components/AppBar';
import { IconButton } from '@akhil-saxena/design-system/components/IconButton';
import { Link } from '@akhil-saxena/design-system/components/Link';
import { Moon, Sun } from '@akhil-saxena/design-system/icons';

export const MENU = [
  { href: '/', label: 'photographs', home: true },
  { href: '/about', label: 'about', home: false },
];

export function PhotosNav({
  wordmark,
  menu,
  current,
}: {
  wordmark: boolean;
  menu: boolean;
  current?: string;
}) {
  const nav = menu
    ? MENU.filter((item) => item.label !== current).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          variant="quiet"
          className={item.home ? 'pub-nav-link js-home' : 'pub-nav-link'}
          aria-current={current === item.label ? 'page' : undefined}
        >
          <span className="pub-nav-text">{item.label}</span>
        </Link>
      ))
    : [];

  return (
    <AppBar
      logo={
        wordmark ? (
          <Link
            href="/"
            variant="quiet"
            className="pub-logo js-home"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Akhil Saxena
          </Link>
        ) : (
          false
        )
      }
      nav={nav}
      actions={
        <IconButton
          id="pub-theme-toggle"
          className="pub-toggle"
          size="lg"
          label="Switch between the dark and light theme"
          icon={
            <>
              <span className="pub-theme-icon pub-theme-icon-sun">
                <Sun size={16} />
              </span>
              <span className="pub-theme-icon pub-theme-icon-moon">
                <Moon size={16} />
              </span>
            </>
          }
        />
      }
    />
  );
}
