import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import logo from '@/public/upbreed-logo.svg';
import ClassesHover from './classes-hover';
import { ChevronDown, CircleQuestionMark, Menu } from 'lucide-react';
import NavLink from '../navlink';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import AuthBanner from '../auth-banner';
import { Activity, Suspense, useState } from 'react';
import SearchInput from './search-courses';
import { useQueryState } from 'nuqs';
import {
  useGetCurrentSubscription,
  useGetToken,
  useGetUserProfile,
} from '@/lib/queries/hooks';
import MenuDropdown from './menu-dropdown';
import MyCoursesHover from './my-courses-hover';
import ContactUs from '../contact-us';
import AvatarCustom from '../ui/custom/avatar';
import {
  CurrentSubscription,
  Subscription,
  UserProfileType,
} from '@/lib/constants';

const Navbar = () => {
  const [mobileSearch, setMobileSearch] = useState(false);
  const [_, setAuth] = useQueryState('auth');
  const pathname = usePathname();
  const { data } = useGetToken();

  const token = data?.data.token;

  const { data: userData, isPending } = useGetUserProfile(token);
  const { data: subscriptionData } = useGetCurrentSubscription();
  const userProfile: UserProfileType = userData?.data.data;
  const subscription: CurrentSubscription[] = subscriptionData?.data;

  const handleSignUp = () => {
    setAuth('sign-up');
  };

  const handleLogin = () => {
    setAuth('login');
  };

  return (
    <>
      <nav className="fixed z-99 flex w-[calc(100vw/var(--site-zoom,1))] justify-center bg-[#001C0C]">
        <div className="flex w-full max-w-7xl items-center justify-between px-9 py-7 text-white md:px-12 md:pt-7 md:pb-5 lg:px-18">
          {!mobileSearch && (
            <Link href="/">
              <Image src={logo} alt="upbreed logo" />
            </Link>
          )}
          {/* {!pathname.includes('news') && !pathname.includes('press') ? ( */}
          <>
            <div className="flex items-center gap-8 text-[13px] font-medium max-lg:hidden">
              <ClassesHover>
                <p>Classes</p>
                <ChevronDown />
              </ClassesHover>
              <NavLink
                href={'/pricing'}
                className={cn(
                  'hover:text-[#D0EA50]',
                  pathname === '/pricing' && 'text-[#D0EA50]',
                )}
              >
                Pricing
              </NavLink>
              <NavLink
                href={'/store'}
                className={cn('hover:text-[#D0EA50]', (pathname.startsWith('/store') || pathname === '/academy') && 'text-[#D0EA50]')}
              >
                Store
              </NavLink>

            </div>
            <div
              className={cn(
                'flex items-center gap-3',
                mobileSearch && 'w-full',
              )}
            >
              <span className="flex max-lg:hidden" title="Help centre">
                <ContactUs>
                  <CircleQuestionMark />
                  <span className="sr-only">Help centre</span>
                </ContactUs>
              </span>
              <SearchInput
                mobileSearch={mobileSearch}
                setMobileSearch={setMobileSearch}
              />
            </div>
            <Activity mode={token ? 'hidden' : 'visible'}>
              <div className="flex items-center gap-8 max-lg:hidden">
                <Button
                  onClick={handleLogin}
                  className="cursor-pointer bg-transparent text-white hover:bg-transparent"
                >
                  Login
                </Button>
                <Button onClick={handleSignUp}>Sign Up</Button>
              </div>
            </Activity>
            <Activity mode={token ? 'visible' : 'hidden'}>
              <>
                <div className="flex items-center gap-7 text-[13px] font-medium max-lg:hidden">
                  {/* <NavLink href="/1-on-1">1 - on - 1</NavLink> */}
                  <NavLink
                    href="/student/sessions"
                    className={cn('hover:text-[#D0EA50]', (pathname.startsWith('/student/sessions') || pathname.startsWith('/sessions')) && 'text-[#D0EA50]')}
                  >
                    My Sessions
                  </NavLink>
                  <MyCoursesHover />
                </div>
                <div className="flex items-center gap-7 max-lg:hidden">
                  <Suspense>
                    <MenuDropdown>
                      <Menu />
                    </MenuDropdown>
                  </Suspense>
                  {isPending ? (
                    <div className="size-9 animate-pulse rounded-full bg-gray-200"></div>
                  ) : (
                    <Link href="/student/settings" title="My profile" className="rounded-full transition-opacity hover:opacity-85">
                      <AvatarCustom
                        src={userProfile?.avatarUrl}
                        alt="My profile"
                        fallback={
                          userProfile
                            ? `${userProfile?.fname[0].toUpperCase()} ${userProfile?.lname[0].toUpperCase()}`
                            : 'A'
                        }
                      />
                    </Link>
                  )}
                </div>
              </>
            </Activity>
          </>
          {/* ) : ( */}
          {/* <Link
              href={pathname.includes('news') ? '/news' : '/press'}
              className="text-sm/[100%] font-semibold"
            >
              {pathname.includes('news') ? 'News' : 'Press Coverage '}
            </Link> */}
          {/* )} */}
        </div>
      </nav>
    </>
  );
};

export default Navbar;

export const CoursesLoading = (props: { className?: string }) => {
  const { className } = props;

  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {[...Array(5)].map((_, i) => (
        <li key={i}>
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
        </li>
      ))}
    </ul>
  );
};
