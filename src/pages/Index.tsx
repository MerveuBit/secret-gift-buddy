import { useState } from "react";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import ParticipantForm from "@/components/ParticipantForm";
import AdminPanel from "@/components/AdminPanel";
import Footer from "@/components/Footer";
import EmailVerificationBanner from "@/components/EmailVerificationBanner";
import MonAmiSecret from "@/components/MonAmiSecret";

const Index = () => {
  const [activeSection, setActiveSection] = useState<'home' | 'participate' | 'admin'>('home');

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HeroSection />;
      case 'participate':
        return (
          <>
            <MonAmiSecret />
            <ParticipantForm />
          </>
        );
      case 'admin':
        return <AdminPanel />;
      default:
        return <HeroSection />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation 
        activeSection={activeSection} 
        onSectionChange={setActiveSection} 
      />
      
      <main>
        <div className="max-w-6xl mx-auto px-6">
          <EmailVerificationBanner />
        </div>
        {renderSection()}
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;