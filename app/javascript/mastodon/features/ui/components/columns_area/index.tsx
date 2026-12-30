import { useCallback, useRef } from 'react';

import classNames from 'classnames';
import { useRouteMatch } from 'react-router-dom';

import { ComposeButton } from '@/mastodon/features/compose/trigger';
import { NavigationPanel } from '@/mastodon/features/navigation_panel';
import { MobileNavigation } from '@/mastodon/features/navigation_panel/mobile_nav';
import { useScrollSensor } from '@/mastodon/hooks/useScrollSensor';
import { useStorageState } from '@/mastodon/hooks/useStorage';
import { useIdentity } from '@/mastodon/identity_context';
import { includeMultiColumnPaths } from '@/mastodon/utils/react_router';
import { isClassicTheme } from '@/mastodon/utils/theme';
import { Footer } from 'mastodon/features/custom_homepage/components/footer';

import { useBreakpoint } from '../../hooks/useBreakpoint';

import { ClassicComposer } from './classic_composer';
import { MultiColumnContent } from './multi_column_content';
import classes from './styles.module.scss';
import multiColClasses from './styles_multi_column.module.scss';

const composeRoutes = includeMultiColumnPaths(['/publish', '/statuses/new']);

export const ColumnsArea: React.FC<{
  singleColumn?: boolean;
  minimalShell?: boolean;
  children: React.ReactElement | React.ReactElement[];
  ref?: React.Ref<HTMLDivElement>;
}> = ({ children, minimalShell, singleColumn, ref }) => {
  const isMobile = useBreakpoint('openable');

  const { accountId, signedIn } = useIdentity();
  const narrow = useBreakpoint('full');
  const composeRoute = useRouteMatch(composeRoutes);
  const classic = isClassicTheme();
  const standalone = classic && !!composeRoute;
  const docked = classic && signedIn && !narrow && !standalone;
  const shouldFocusToggleButtonRef = useRef(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useStorageState<boolean>(
    `navigation-sidebar-collapsed${singleColumn ? '' : '-multi-column'}`,
    singleColumn ? false : true,
    { prefix: accountId },
  );
  const toggleIsCollapsed = useCallback(() => {
    shouldFocusToggleButtonRef.current = true;
    setIsSidebarCollapsed(!isSidebarCollapsed);
  }, [isSidebarCollapsed, setIsSidebarCollapsed]);

  const multiColScrollSensor = useScrollSensor();

  if (minimalShell) {
    return (
      <div ref={ref} className={classNames(classes.root, classes.rootMinimal)}>
        {isMobile && <MobileNavigation />}
        <div className={classes.main}>
          <div>{children}</div>

          <Footer />
        </div>
      </div>
    );
  }

  const composer = standalone ? null : docked ? (
    <ClassicComposer singleColumn={singleColumn} />
  ) : (
    <ComposeButton />
  );

  if (singleColumn) {
    return (
      <div
        ref={ref}
        className={classNames(classes.root, docked && classes.docked)}
        data-collapsed={isSidebarCollapsed}
      >
        <div className={classes.navigationWrapper}>
          <NavigationPanel
            afterTimeline={docked}
            hideNewPostButton={docked}
            collapsed={isSidebarCollapsed}
            onToggleCollapsed={toggleIsCollapsed}
            shouldFocusToggleButtonRef={shouldFocusToggleButtonRef}
          />
        </div>
        {isMobile ? <MobileNavigation hideComposer={standalone} /> : composer}

        <main className={classes.main}>{children}</main>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={classNames(
        multiColClasses.root,
        docked && multiColClasses.docked,
      )}
      data-collapsed={isSidebarCollapsed}
    >
      <div
        className={multiColClasses.navigationWrapper}
        data-is-scrolled={!multiColScrollSensor.isInViewport}
      >
        <NavigationPanel
          hideNewPostButton={docked}
          multiColumn
          collapsed={isSidebarCollapsed}
          onToggleCollapsed={toggleIsCollapsed}
          shouldFocusToggleButtonRef={shouldFocusToggleButtonRef}
        />
      </div>
      {composer}
      <main className={multiColClasses.main}>
        {multiColScrollSensor.sensor}
        <MultiColumnContent>{children}</MultiColumnContent>
      </main>
    </div>
  );
};
