import { Metadata } from 'next';
import { Suspense } from 'react';
import CourseStatus from './course-status';

export const metadata: Metadata = {
  title: 'Upbreed Learn | Payment',
  description: 'Checking your payment.',
  robots: { index: false },
};

const Page = () => (
  <Suspense>
    <CourseStatus />
  </Suspense>
);

export default Page;
