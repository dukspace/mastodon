import type React from 'react';
import { useCallback, useEffect, useId } from 'react';

import { FormattedMessage } from 'react-intl';

import classNames from 'classnames';

import { XIcon } from '@phosphor-icons/react';

import { insertEmojiCompose } from '@/mastodon/actions/compose';
import { IconButton } from '@/mastodon/components/button';
import type { OnEmojiPick } from '@/mastodon/components/emoji/picker';
import { normalizeKey } from '@/mastodon/components/hotkeys/utils';
import {
  closeComposer,
  closeOrMinimizeComposer,
  getComposerTextarea,
  submitComposer,
} from '@/mastodon/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import { ComposeAttachments } from './components/attachments';
import { ComposeFooter } from './components/footer';
import { ComposeFormHeader, ComposeFormTitle } from './components/header';
import { ComposeHints } from './components/hints';
import { LanguageButton } from './components/language';
import { ComposeReply } from './components/reply';
import { selectComposePrivacy } from './components/selectors';
import { ComposeSensitiveField } from './components/sensitive';
import { ComposeSettingsMenu } from './components/settings';
import { ComposeTextarea } from './components/textarea';
import { ComposeVisibility } from './components/visibility';
import classes from './styles.module.scss';

interface ComposeFormProps {
  docked?: boolean;
  autoFocus?: boolean;
  headless?: boolean;
  className?: string;
  noMinimize?: boolean;
  redirectOnSuccess?: boolean;
}

export const ComposeForm: React.FC<
  ComposeFormProps & React.ComponentPropsWithRef<'form'>
> = ({
  docked,
  autoFocus,
  headless,
  className,
  noMinimize,
  redirectOnSuccess,
  ...props
}) => {
  const visibility = useAppSelector(selectComposePrivacy);
  const isEditing = useAppSelector((state) => !!state.compose.get('id'));
  const isReplying = useAppSelector(
    (state) => !!state.compose.get('in_reply_to'),
  );

  const { onCancel, onEmojiPick, onSubmit } = useComposeHandlers({
    docked,
    redirectOnSuccess,
  });

  const titleId = useId();
  const hintsId = useId();

  return (
    <form
      {...props}
      role={docked ? undefined : 'dialog'}
      data-docked={docked || undefined}
      onSubmit={onSubmit}
      aria-labelledby={titleId}
      className={classNames(
        className,
        classes.root,
        headless && classes.headless,
        visibility === 'direct' && classes.background,
      )}
    >
      {docked ? (
        <ComposeFormTitle id={titleId} className='sr-only' />
      ) : (
        !headless && <ComposeFormHeader id={titleId} noMinimize={noMinimize} />
      )}

      <div className={classes.toolbar}>
        <ComposeVisibility className={classes.flexGrowWrap} />

        <LanguageButton />

        <ComposeSettingsMenu />

        {docked && (isEditing || isReplying) && (
          <IconButton
            icon={XIcon}
            size='sm'
            onClick={onCancel}
            tooltipPlacement='bottom'
          >
            <FormattedMessage
              id='confirmation_modal.cancel'
              defaultMessage='Cancel'
            />
          </IconButton>
        )}
      </div>

      <ComposeTextarea
        autoFocus={autoFocus}
        aria-describedby={hintsId}
        beforeTextArea={
          <>
            <ComposeReply />

            <ComposeSensitiveField />
          </>
        }
      >
        <ComposeAttachments className={classes.attachments} />
      </ComposeTextarea>

      <ComposeHints id={hintsId} />

      <ComposeFooter onEmojiPick={onEmojiPick} />
    </form>
  );
};

const allowedAroundShortCode =
  '><\u0085\u0020\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u202f\u205f\u3000\u2028\u2029\u0009\u000a\u000b\u000c\u000d';

function useComposeHandlers({ docked, redirectOnSuccess }: ComposeFormProps) {
  const text = useAppSelector((state) => state.compose.get('text') as string);

  const dispatch = useAppDispatch();

  const isModalOpen = useAppSelector((state) => state.modal.stack.size > 0);
  useEffect(() => {
    if (docked) return;

    function escapeComposer(event: KeyboardEvent) {
      const key = normalizeKey(event.key);
      if (key !== 'escape' || isModalOpen) {
        return;
      }

      if (!event.defaultPrevented) {
        dispatch(closeOrMinimizeComposer());
      }
    }

    document.addEventListener('keydown', escapeComposer);
    return () => {
      document.removeEventListener('keydown', escapeComposer);
    };
  }, [dispatch, docked, isModalOpen]);

  const onCancel = useCallback(() => {
    dispatch(closeComposer());
  }, [dispatch]);

  const onEmojiPick: OnEmojiPick = useCallback(
    (emoji) => {
      const position = getComposerTextarea()?.selectionStart ?? 0;
      const beforePosition = text[position - 1];
      const needsSpace =
        'custom' in emoji &&
        !!emoji.custom &&
        !!beforePosition &&
        !allowedAroundShortCode.includes(beforePosition);
      dispatch(insertEmojiCompose(position, emoji, needsSpace));
    },
    [dispatch, text],
  );

  // Submit status
  const onSubmit = useCallback(
    (event?: React.SubmitEvent) => {
      if (event?.defaultPrevented) {
        return false;
      }
      dispatch(
        submitComposer({
          redirectOnSuccess,
        }),
      );

      event?.preventDefault();
      return false;
    },
    [dispatch, redirectOnSuccess],
  );

  return {
    onCancel,
    onSubmit,
    onEmojiPick,
  };
}
