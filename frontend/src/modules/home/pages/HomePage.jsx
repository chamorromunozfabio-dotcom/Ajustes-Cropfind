import HeroSection from '@/modules/home/components/HeroSection';
import HomeShowcaseSections from '@/modules/home/components/HomeShowcaseSections';
import AgroBackdrop from '@/modules/home/components/AgroBackdrop';
import Footer from '@/shared/components/layout/Footer';

export default function HomePage() {
  return (
    <main className="relative">
      <AgroBackdrop />
      <HeroSection />
      <HomeShowcaseSections />
      <Footer />
    </main>
  );
}
