import { HeartIcon, StarIcon } from '@phosphor-icons/react';
import { render } from '@testing-library/react';

import { StatusLikeActiveIcon, StatusLikeIcon } from './icons';
import {
  StatusLikeBurstActiveIcon,
  StatusLikeBurstIcon,
} from './like_burst_icon';

describe('Status favourite icons', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.themeColor;
  });

  it.each([
    ['default', 'indigo'],
    ['classic', 'indigo'],
    ['classic', 'golden_amber'],
    ['classic', 'verdant_canopy'],
    ['classic', 'blossom_sky'],
  ])('uses the %s theme with %s at render time', (theme, color) => {
    document.documentElement.dataset.themeColor = color;
    document.documentElement.dataset.theme = theme;
    const Expected = theme === 'default' ? HeartIcon : StarIcon;
    const { container } = render(
      <>
        <Expected />
        <Expected weight='fill' />
        <StatusLikeIcon />
        <StatusLikeActiveIcon />
        <StatusLikeBurstIcon />
        <StatusLikeBurstActiveIcon />
      </>,
    );
    const paths = Array.from(container.querySelectorAll('svg'), (svg) =>
      svg.querySelector('path')?.getAttribute('d'),
    );
    expect(paths.slice(2)).toEqual([
      ...paths.slice(0, 2),
      ...paths.slice(0, 2),
    ]);
    expect(container.querySelectorAll('svg circle').length).toBeGreaterThan(0);
  });
});
