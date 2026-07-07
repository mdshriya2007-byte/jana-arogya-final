import React from 'react';
import HeroSection from '@/components/home/herosection';
import quickservice from '@/components/home/quickservice';
import FeaturedDoctors from '@/components/home/FeaturedDoctors';
import announcmentsbanner from '@/components/home/announcmentsbanner';

export default function Home() {
  return (
    <div>
      <HeroSection />
      <quickservice/>
      <FeaturedDoctors />
      <announcmentsbanner />
    </div>
  );
}