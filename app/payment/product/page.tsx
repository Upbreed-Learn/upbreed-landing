import { Metadata } from 'next';
import { Suspense } from 'react';
import ProductStatus from './product-status';

export const metadata: Metadata = {
  title: 'Upbreed Learn | Payment',
  description: 'Checking your payment.',
  robots: { index: false },
};

const Page = () => (
  <Suspense>
    <ProductStatus />
  </Suspense>
);

export default Page;
