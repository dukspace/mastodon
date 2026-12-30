import { IntlProvider } from 'react-intl';

import { Map as ImmutableMap } from 'immutable';

import { render } from '@testing-library/react';
import { vi } from 'vitest';

import { ComposeFormHeader } from './header';

const dispatch = vi.fn();
const compose = ImmutableMap<string, string>();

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

describe('ComposeFormHeader', () => {
  it('keeps the title, minimize and close controls for pop-out composers', () => {
    const { getByRole } = render(
      <IntlProvider locale='en'>
        <ComposeFormHeader />
      </IntlProvider>,
    );
    expect(
      getByRole('heading', { name: 'New post' }).closest('header'),
    ).not.toBeNull();
    expect(getByRole('button', { name: 'Minimize composer' })).toBeTruthy();
    expect(getByRole('button', { name: 'Close' })).toBeTruthy();
  });
});
