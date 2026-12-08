import { Hero } from './home/Hero';
import { ProductPreview } from './home/ProductPreview';
import { CompanyPreview } from './home/CompanyPreview';
import { WorkSteps } from './home/WorkSteps';
import { DrawingCallout } from './home/DrawingCallout';
import { RequestSection } from './home/RequestSection';

export function HomePage() {
  return (
    <>
      <Hero />
      <ProductPreview />
      <CompanyPreview />
      <WorkSteps />
      <DrawingCallout />
      <RequestSection />
    </>
  );
}
