import { Button } from "@/components/ui/button";
import { Gift, Users, Sparkles } from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20"></div>
      </div>
      
      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Sparkles className="absolute top-20 left-20 text-accent animate-float opacity-60" size={24} />
        <Gift className="absolute top-40 right-32 text-primary animate-float opacity-40" size={32} />
        <Sparkles className="absolute bottom-32 left-32 text-secondary animate-float opacity-50" size={20} />
        <Gift className="absolute bottom-20 right-20 text-accent animate-float opacity-30" size={28} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <div className="bg-gradient-card backdrop-blur-sm rounded-2xl p-8 md:p-12 shadow-card">
          <div className="mb-6 flex justify-center">
            <div className="bg-gradient-primary p-4 rounded-full shadow-festive">
              <Gift className="w-12 h-12 text-primary-foreground" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-hero bg-clip-text text-transparent">
            Ami(e) Inconnu(e)
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Organisez facilement votre échange de cadeaux anonyme entre étudiants, 
            même à distance ! Tirage automatique, notifications par email et anonymat garanti.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button variant="festive" size="lg" className="min-w-48">
              <Users className="mr-2" />
              Rejoindre l'échange
            </Button>
            <Button variant="outline" size="lg" className="min-w-48">
              <Sparkles className="mr-2" />
              Interface Admin
            </Button>
          </div>
          
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="text-center">
              <div className="bg-primary/10 p-3 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Inscription Simple</h3>
              <p className="text-sm text-muted-foreground">Inscrivez-vous en quelques clics avec votre email</p>
            </div>
            
            <div className="text-center">
              <div className="bg-secondary/10 p-3 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Tirage Automatique</h3>
              <p className="text-sm text-muted-foreground">Algorithme équitable et anonyme</p>
            </div>
            
            <div className="text-center">
              <div className="bg-accent/10 p-3 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <Gift className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Notification Email</h3>
              <p className="text-sm text-muted-foreground">Recevez votre attribution par email</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;