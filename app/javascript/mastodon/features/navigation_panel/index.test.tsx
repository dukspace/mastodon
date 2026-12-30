import type { PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';

import { IntlProvider } from 'react-intl';

import { MemoryRouter } from 'react-router-dom';

import { render, within } from '@testing-library/react';
import { vi } from 'vitest';

import {
  PERMISSION_MANAGE_REPORTS,
  PERMISSION_VIEW_DASHBOARD,
} from '@/mastodon/permissions';

import { NavigationPanel } from './index';

vi.mock('@phosphor-icons/react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  UserIcon: () => <svg data-user-icon />,
  CaretLineLeftIcon: () => <svg data-direction='left' />,
  CaretLineRightIcon: () => <svg data-direction='right' />,
}));
const options = vi.hoisted(() => ({
  permissions: 0,
  requests: 0,
  tags: false,
}));
vi.mock('@/mastodon/identity_context', () => ({
  useIdentity: () => ({
    signedIn: true,
    accountId: '42',
    permissions: options.permissions,
  }),
}));
vi.mock('@/mastodon/initial_state', () => ({
  domain: 'example.org',
  trendsEnabled: true,
  disabledAccountId: null,
  customAppIcon: null,
  title: 'Test',
}));
vi.mock('@/mastodon/is_mobile', () => ({ transientSingleColumn: false }));
vi.mock('@/mastodon/hooks/useScrollSensor', () => ({
  useScrollSensor: () => ({}),
}));
vi.mock('@/mastodon/store', () => ({ useAppDispatch: () => vi.fn() }));
vi.mock('@/mastodon/reducers/slices/composer', () => ({}));
vi.mock('@/mastodon/reducers/slices/navigation', () => ({}));
vi.mock('@/mastodon/components/logo', () => ({ IconLogo: () => null }));
vi.mock('@/mastodon/components/menu', () => ({
  Menu: ({ children }: PropsWithChildren) => children,
  MenuItemLink: ({ children }: PropsWithChildren) => <span>{children}</span>,
  MenuItem: ({ children }: PropsWithChildren) => <span>{children}</span>,
  MenuItemDivider: () => <hr />,
  MenuList: ({ children }: PropsWithChildren) =>
    createPortal(<div role='menu'>{children}</div>, document.body),
  MenuTrigger: ({
    as: Trigger,
    ...props
  }: PropsWithChildren<{ as: React.ElementType }>) => <Trigger {...props} />,
  MenuItemGroup: ({
    label,
    children,
  }: PropsWithChildren<{ label: React.ReactNode }>) => (
    <div>
      <span>{label}</span>
      {children}
    </div>
  ),
}));
vi.mock('@/mastodon/actions/modal', () => ({ openModal: vi.fn() }));
vi.mock('@/mastodon/components/avatar', () => ({
  Avatar: () => <img alt='' />,
}));
vi.mock('@/mastodon/components/badge', () => ({ Badge: () => null }));
vi.mock('@/mastodon/components/display_name', () => ({
  DisplayName: () => 'Test User',
}));
vi.mock('@/mastodon/components/display_name/default', () => ({
  useAccountHandle: () => '@test',
}));
vi.mock('@/mastodon/components/lockup', () => ({
  LockupWrapper: ({ children }: PropsWithChildren) => children,
  LockupContent: ({ children }: PropsWithChildren) => children,
}));
vi.mock('@/mastodon/hooks/useAccount', () => ({
  useAccount: () => ({ acct: 'test' }),
}));
vi.mock('../annual_report/nav_item', () => ({
  AnnualReportMenuItem: () => null,
}));
vi.mock('@/mastodon/components/search', () => ({ Search: () => null }));
vi.mock('@/mastodon/store/typed_functions', () => ({}));
vi.mock('./hooks', () => ({
  useNotificationsCount: () => 4,
  useCustomFeeds: () => ({ customFeeds: [] }),
  useFollowedHashtags: () => ({
    followedHashtags: options.tags ? [{ name: 'test' }] : [],
  }),
  useFollowRequestsCount: () => options.requests,
  usePublicFeedsLink: () => ({
    link: '/public/local',
    label: 'Public Feeds',
    icon: () => null,
  }),
}));
vi.mock('./mini_nav', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  MiniNav: () => <div>Core</div>,
  MiniHomeLink: () => <span>Home</span>,
  MiniMessagesLink: () => <span>Messages</span>,
  MiniNotificationsLink: () => <span>Notifications</span>,
}));
vi.mock('./footer_links', () => ({ FooterLinks: () => null }));
vi.mock('./list_section', () => ({
  ListSection: ({ title }: { title: React.ReactNode }) => <li>{title}</li>,
}));
vi.mock('./logged_out_info', () => ({}));
vi.mock('./navigation_link', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  NavigationLink: ({ children }: PropsWithChildren) => <li>{children}</li>,
}));

describe.each([true, false])('NavigationPanel collapsed=%s', (collapsed) => {
  it.each([
    ['Classic single', true, false],
    ['Classic multi', true, true],
    ['standard single', false, false],
    ['standard multi', false, true],
  ] as const)('%s', (_, docked, multiColumn) => {
    const { container, queryByRole, queryByText } = render(
      <IntlProvider locale='en'>
        <MemoryRouter>
          <NavigationPanel
            collapsed={collapsed}
            multiColumn={multiColumn}
            afterTimeline={docked && !multiColumn}
            hideNewPostButton={docked}
          />
        </MemoryRouter>
      </IntlProvider>,
    );
    expect(!!queryByRole('button', { name: 'New Post' })).toBe(!docked);
    const pointsLeft = collapsed
      ? !docked && !multiColumn
      : docked || multiColumn;
    expect(
      container.querySelector('button svg')?.getAttribute('data-direction'),
    ).toBe(pointsLeft ? 'left' : 'right');
    if (collapsed) {
      const account = within(container).getByRole('button', {
        name: 'Account',
      });
      expect(!!account.querySelector('[data-user-icon]')).toBe(docked);
      expect(!!account.querySelector('img')).toBe(!docked);
    }
    if (collapsed || docked) {
      const menu = within(document.body)
        .getByText('Sign Out')
        .closest('[role=menu]');
      expect(
        Array.from(menu?.querySelectorAll('span, hr') ?? [], (item) =>
          item.tagName === 'HR' ? 'divider' : item.textContent,
        ),
      ).toEqual([
        ...(docked ? [] : ['Test User', 'View Profile']),
        'Settings',
        'divider',
        'Collections',
        'Liked Posts',
        'divider',
        'Relationships',
        'Followers',
        'Following',
        'Muted',
        'Blocked',
        'divider',
        'Sign Out',
      ]);
    }
    if (collapsed && !docked) {
      expect(items(container).slice(0, 5)).toEqual([
        'Home',
        'Search',
        'Messages',
        'Notifications',
        'Account',
      ]);
    }
    if (!collapsed) {
      expect(!!queryByText('Core')).toBe(!docked);
      for (const label of ['Home', 'Notifications', 'Favorites', 'Settings']) {
        expect(!!within(container).queryByText(label)).toBe(docked);
      }
    }
  });
});

function items(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll('nav > ul > *'),
    (item) => item.textContent,
  );
}

describe('Classic navigation order', () => {
  afterEach(() => {
    Object.assign(options, { permissions: 0, requests: 0, tags: false });
  });

  it.each([
    [0, false, 0],
    [1, true, PERMISSION_MANAGE_REPORTS | PERMISSION_VIEW_DASHBOARD],
    [1, false, PERMISSION_VIEW_DASHBOARD],
    [0, true, PERMISSION_MANAGE_REPORTS],
  ] as const)(
    'matches in both states with requests=%s, tags=%s and permissions=%s',
    (requests, tags, permissions) => {
      Object.assign(options, { requests, tags, permissions });
      const expected = [
        'Home',
        'Notifications',
        'Explore',
        'Public Feeds',
        'Messages',
        'Saved Posts',
        'Favorites',
        ...(requests ? ['Follow Requests'] : []),
        'Custom Feeds',
        ...(tags ? ['Followed Hashtags'] : []),
        'Settings',
        'Account',
        ...(permissions & PERMISSION_MANAGE_REPORTS ? ['Moderation'] : []),
        ...(permissions & PERMISSION_VIEW_DASHBOARD ? ['Administration'] : []),
      ];
      for (const collapsed of [false, true]) {
        const view = render(
          <IntlProvider locale='en'>
            <MemoryRouter>
              <NavigationPanel collapsed={collapsed} hideNewPostButton />
            </MemoryRouter>
          </IntlProvider>,
        );
        expect(items(view.container)).toEqual(expected);
        view.unmount();
      }
    },
  );
});
