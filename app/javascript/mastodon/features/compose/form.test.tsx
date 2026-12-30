import { IntlProvider } from 'react-intl';

import { Map as ImmutableMap } from 'immutable';

import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import { ComposeForm } from './form';

const dispatch = vi.fn();
let compose = ImmutableMap<string, string>();

vi.mock('@/mastodon/store', async () => {
  const { createSelector } = await import('@reduxjs/toolkit');
  return {
    createAppSelector: createSelector,
    useAppDispatch: () => dispatch,
    useAppSelector: (selector: (state: unknown) => unknown) =>
      selector({ compose, modal: { stack: { size: 0 } } }),
  };
});

vi.mock('@/mastodon/reducers/slices/composer', () => ({
  closeComposer: () => ({ type: 'close' }),
  selectIsMinimized: () => false,
}));

vi.mock('@/mastodon/actions/compose', () => ({}));
vi.mock('./components/attachments', () => ({ ComposeAttachments: () => null }));
vi.mock('./components/footer', () => ({ ComposeFooter: () => null }));
vi.mock('./components/hints', () => ({ ComposeHints: () => null }));
vi.mock('./components/language', () => ({
  LanguageButton: () => <button type='button'>Language</button>,
}));
vi.mock('./components/reply', () => ({ ComposeReply: () => null }));
vi.mock('./components/sensitive', () => ({
  ComposeSensitiveField: () => null,
}));
vi.mock('./components/settings', () => ({
  ComposeSettingsMenu: () =>
    compose.get('privacy') === 'direct' ? null : (
      <button type='button'>Settings</button>
    ),
}));
vi.mock('./components/textarea', () => ({ ComposeTextarea: () => null }));
vi.mock('./components/visibility', () => ({ ComposeVisibility: () => null }));

describe('ComposeForm', () => {
  it.each([
    [null, 'New post'],
    ['in_reply_to', 'New reply'],
    ['id', 'Edit post'],
  ] as const)(
    'labels a docked form with a hidden heading (%s)',
    (field, title) => {
      compose = ImmutableMap<string, string>(field ? { [field]: '42' } : {});
      const { getByRole } = render(
        <IntlProvider locale='en'>
          <ComposeForm docked />
        </IntlProvider>,
      );
      const form = getByRole('form', { name: title });
      expect(form.querySelector('header')).toBeNull();
      expect(form.querySelector('h2.sr-only')?.id).toBe(
        form.getAttribute('aria-labelledby'),
      );
    },
  );

  it.each([
    ['new post', true, null, null],
    ['reply', true, 'in_reply_to', 'Settings'],
    ['private reply', true, 'in_reply_to', 'Language'],
    ['edit', true, 'id', 'Settings'],
    ['non-docked reply', false, 'in_reply_to', null],
    ['non-docked edit', false, 'id', null],
  ] as const)(
    'places Cancel correctly for a %s',
    (mode, docked, field, adjacent) => {
      dispatch.mockClear();
      compose = ImmutableMap<string, string>(field ? { [field]: '42' } : {});
      if (mode === 'private reply') compose = compose.set('privacy', 'direct');
      const { getByRole, queryByRole } = render(
        <IntlProvider locale='en'>
          <ComposeForm docked={docked} />
        </IntlProvider>,
      );
      if (!docked) {
        expect(
          getByRole('button', { name: 'Close' }).closest('header'),
        ).not.toBeNull();
      }
      const cancel = queryByRole('button', { name: 'Cancel' });
      if (!adjacent) {
        expect(cancel).toBeNull();
        return;
      }
      expect(getByRole('button', { name: adjacent }).nextElementSibling).toBe(
        cancel,
      );
      fireEvent.click(getByRole('button', { name: 'Cancel' }));
      expect(dispatch).toHaveBeenCalledWith({ type: 'close' });
    },
  );
});
