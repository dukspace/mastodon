import type { PropsWithChildren } from 'react';

import { IntlProvider } from 'react-intl';

import { MemoryRouter } from 'react-router-dom';

import { render } from '@testing-library/react';
import { vi } from 'vitest';

import { ColumnsArea } from './index';

const screenState = vi.hoisted(() => ({
  accountId: '42',
  displayState: 'hidden',
  width: 1175,
  signedIn: true,
  changed: false,
  editingId: '',
  dispatch: vi.fn(),
}));

vi.mock('../../hooks/useBreakpoint', () => ({
  useBreakpoint: (name: string) =>
    screenState.width < (name === 'full' ? 1175 : 760),
}));
vi.mock('@/mastodon/components/search', () => ({
  Search: () => <input type='search' />,
}));
vi.mock('@/mastodon/components/avatar', () => ({ Avatar: () => null }));
vi.mock('@/mastodon/components/display_name', () => ({
  DisplayName: () => <span>Test</span>,
}));
vi.mock('@/mastodon/hooks/useAccount', () => ({
  useAccount: () => ({ acct: 'test' }),
}));
vi.mock('@/mastodon/identity_context', () => ({
  useIdentity: () => screenState,
}));
vi.mock('@/mastodon/hooks/useScrollSensor', () => ({
  useScrollSensor: () => ({}),
}));
vi.mock('@/mastodon/features/navigation_panel', () => ({
  NavigationPanel: ({ hideNewPostButton }: { hideNewPostButton: boolean }) => (
    <nav>{!hideNewPostButton && 'New Post'}</nav>
  ),
}));
vi.mock('mastodon/features/custom_homepage/components/footer', () => ({
  Footer: () => null,
}));
vi.mock('./multi_column_content', () => ({
  MultiColumnContent: ({ children }: PropsWithChildren) => children,
}));
vi.mock('@/mastodon/features/compose/form', () => ({
  ComposeForm: ({ docked }: { docked?: boolean }) => (
    <form data-docked={docked} />
  ),
}));
vi.mock('@/mastodon/features/compose/trigger', () => ({
  ComposeButton: () => <button type='button'>Compose</button>,
}));
vi.mock('@/mastodon/features/navigation_panel/mobile_nav', () => ({
  MobileNavigation: ({ hideComposer }: { hideComposer?: boolean }) => (
    <nav>{!hideComposer && <button type='button'>Mobile</button>}</nav>
  ),
}));
vi.mock('@/mastodon/reducers/slices/composer', () => ({
  selectComposerIsChanged: () => screenState.changed,
  requestComposerFocus: () => ({ type: 'focus' }),
  minimizeComposer: () => ({ type: 'minimize' }),
}));
vi.mock('@/mastodon/store', () => ({
  useAppDispatch: () => screenState.dispatch,
  useAppSelector: (select: (state: unknown) => unknown) =>
    select({
      compose: { get: () => screenState.editingId },
      composer: screenState,
    }),
}));

describe('ColumnsArea composer ownership', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = 'classic';
    Object.assign(screenState, {
      signedIn: true,
      accountId: '42',
      displayState: 'hidden',
      width: 1175,
      editingId: '',
      changed: false,
    });
    localStorage.clear();
    screenState.dispatch.mockClear();
  });

  afterEach(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.themeColor;
  });

  function layout(singleColumn = true, path = '/home', content = <article />) {
    return (
      <IntlProvider locale='en'>
        <MemoryRouter initialEntries={[path]}>
          <ColumnsArea singleColumn={singleColumn}>{content}</ColumnsArea>
        </MemoryRouter>
      </IntlProvider>
    );
  }

  describe.each(['indigo', 'golden_amber', 'verdant_canopy', 'blossom_sky'])(
    '%s',
    (color) => {
      it.each([true, false])(
        'mounts one dock without a trigger (singleColumn=%s)',
        (single) => {
          document.documentElement.dataset.themeColor = color;
          const { container } = render(layout(single));
          expect(container.querySelector('nav')?.textContent).toBe('');
          expect(container.querySelectorAll('form')).toHaveLength(1);
          expect(container.querySelector('form[data-docked]')).not.toBeNull();
          expect(container.querySelector('input[type=search]')).not.toBeNull();
          expect(
            container.querySelector('a[href="/@test"]')?.textContent,
          ).toContain('@test');
          expect(
            container.querySelector('a[href="/settings/profile"]'),
          ).toBeNull();
          expect(container.querySelector('button')).toBeNull();
        },
      );
    },
  );

  it.each([true, false])(
    'keeps the default trigger (singleColumn=%s)',
    (single) => {
      document.documentElement.dataset.theme = 'default';
      const { container, getByText } = render(layout(single));
      expect(container.querySelector('form')).toBeNull();
      expect(getByText('New Post')).toBeTruthy();
      expect(getByText('Compose')).toBeTruthy();
    },
  );

  it('retains a dock draft and switches to the desktop then mobile trigger', () => {
    screenState.changed = true;
    const { container, rerender, getByText } = render(layout());
    expect(screenState.dispatch).toHaveBeenCalledWith({ type: 'minimize' });
    screenState.width = 1174;
    rerender(layout());
    expect(getByText('New Post')).toBeTruthy();
    expect(container.querySelector('form')).toBeNull();
    expect(getByText('Compose')).toBeTruthy();
    screenState.width = 600;
    rerender(layout());
    expect(getByText('Mobile')).toBeTruthy();
    expect(container.querySelectorAll('button')).toHaveLength(1);
  });

  it('requests focus when an edit loads into the existing dock', () => {
    const { container, rerender } = render(layout());
    const form = container.querySelector('form');
    expect(screenState.dispatch).not.toHaveBeenCalled();
    screenState.editingId = '42';
    rerender(layout());
    expect(container.querySelector('form')).toBe(form);
    expect(screenState.dispatch).toHaveBeenCalledWith({ type: 'focus' });
  });

  it('does not dock for visitors', () => {
    screenState.signedIn = false;
    expect(render(layout()).container.querySelector('form')).toBeNull();
  });

  it('keeps the mobile navigation without its trigger on a publishing page', () => {
    screenState.width = 600;
    const { container } = render(layout(true, '/publish/', <form />));
    expect(container.querySelectorAll('form')).toHaveLength(1);
    expect(container.querySelector('button')).toBeNull();
  });

  it.each(['/publish', '/deck/statuses/new'])(
    'leaves the form to %s',
    (path) => {
      const { container } = render(layout(path === '/publish', path, <form />));
      expect(container.querySelectorAll('form')).toHaveLength(1);
      expect(container.querySelector('button')).toBeNull();
    },
  );
});
