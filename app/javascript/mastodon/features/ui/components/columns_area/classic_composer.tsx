import { useEffect } from 'react';

import { Link } from 'react-router-dom';

import { Avatar } from '@/mastodon/components/avatar';
import { DisplayName } from '@/mastodon/components/display_name';
import { Search } from '@/mastodon/components/search';
import { ComposeForm } from '@/mastodon/features/compose/form';
import { useAccount } from '@/mastodon/hooks/useAccount';
import { useConfirmBeforePageClose } from '@/mastodon/hooks/useConfirmBeforePageClose';
import { useIdentity } from '@/mastodon/identity_context';
import {
  minimizeComposer,
  requestComposerFocus,
  selectComposerIsChanged,
} from '@/mastodon/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import classes from './styles.module.scss';

export const ClassicComposer: React.FC<{
  singleColumn?: boolean;
}> = ({ singleColumn }) => {
  const { accountId } = useIdentity();
  const account = useAccount(accountId);
  const changed = useAppSelector(selectComposerIsChanged);
  const displayState = useAppSelector((state) => state.composer.displayState);
  const editingId = useAppSelector((state) => state.compose.get('id'));
  const dispatch = useAppDispatch();
  useConfirmBeforePageClose(changed);

  useEffect(() => {
    if (editingId) dispatch(requestComposerFocus());
  }, [dispatch, editingId]);

  // A draft typed directly in the dock must remain accessible after narrowing.
  useEffect(() => {
    if (changed && displayState === 'hidden') dispatch(minimizeComposer());
  }, [changed, displayState, dispatch]);

  return (
    <div className={classes.drawer}>
      <Search singleColumn={!!singleColumn} context='sidebar' />
      {account && (
        <div className={classes.account}>
          <Link className={classes.profile} to={`/@${account.acct}`}>
            <Avatar account={account} size={40} />
            <span className={classes.identity}>
              <DisplayName variant='simple' account={account} />
              <span className={classes.handle}>@{account.acct}</span>
            </span>
          </Link>
        </div>
      )}
      <ComposeForm docked />
    </div>
  );
};
