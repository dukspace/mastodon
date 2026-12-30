import {
  ArrowsClockwiseIcon,
  BookmarkSimpleIcon,
  ChatCircleIcon,
  HeartIcon,
  StarIcon,
  QuotesIcon,
} from '@phosphor-icons/react';

import { isClassicTheme } from '@/mastodon/utils/theme';
import BoostActiveIcon from '@/svg-icons/boost_active.svg?react';

import { iconWeight } from '../icon';

export const StatusReplyIcon = ChatCircleIcon;
export const StatusReplyAllIcon = StatusReplyIcon;
export const StatusQuoteIcon = QuotesIcon;
export const StatusBoostIcon = ArrowsClockwiseIcon;
export const StatusBoostActiveIcon = BoostActiveIcon;
export const StatusLikeIcon: React.FC<
  React.ComponentProps<typeof HeartIcon>
> = (props) => {
  const Icon = isClassicTheme() ? StarIcon : HeartIcon;
  return <Icon {...props} />;
};
export const StatusLikeActiveIcon: typeof StatusLikeIcon = (props) => (
  <StatusLikeIcon {...props} weight='fill' />
);
export const StatusBookmarkIcon = BookmarkSimpleIcon;
export const StatusBookmarkActiveIcon = iconWeight(BookmarkSimpleIcon, 'fill');
