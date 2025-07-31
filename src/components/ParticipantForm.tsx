import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, User, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ParticipantForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    preferences: ""
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation simple
    if (!formData.name || !formData.email) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive"
      });
      return;
    }

    // Simulation d'inscription réussie
    toast({
      title: "Inscription réussie ! 🎉",
      description: "Vous recevrez un email lorsque le tirage sera effectué.",
    });

    // Reset form
    setFormData({ name: "", email: "", preferences: "" });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <section className="py-16 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-hero bg-clip-text text-transparent">
            Rejoignez l'échange
          </h2>
          <p className="text-muted-foreground">
            Inscrivez-vous pour participer au tirage au sort des cadeaux
          </p>
        </div>

        <Card className="shadow-card bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Informations du participant
            </CardTitle>
            <CardDescription>
              Remplissez vos informations pour participer à l'échange de cadeaux
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nom complet *
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Votre nom et prénom"
                  required
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email *
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre.email@exemple.com"
                  required
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferences" className="text-sm font-medium flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  Préférences de cadeaux (optionnel)
                </Label>
                <Textarea
                  id="preferences"
                  name="preferences"
                  value={formData.preferences}
                  onChange={handleChange}
                  placeholder="Ex: J'aime la lecture, la musique, le sport... Ou mes couleurs préférées sont..."
                  rows={4}
                  className="transition-all duration-300 focus:ring-2 focus:ring-primary/20"
                />
                <p className="text-xs text-muted-foreground">
                  Ces informations aideront votre ami(e) inconnu(e) à choisir un cadeau qui vous plaira
                </p>
              </div>

              <Button type="submit" variant="festive" className="w-full" size="lg">
                S'inscrire à l'échange
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8 p-6 bg-accent/10 rounded-lg border border-accent/20">
          <h3 className="font-semibold text-accent-foreground mb-2 flex items-center gap-2">
            <Heart className="w-5 h-5 text-accent" />
            Comment ça marche ?
          </h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Inscrivez-vous avec vos informations</li>
            <li>• Attendez que l'organisateur lance le tirage</li>
            <li>• Recevez par email le nom de votre ami(e) inconnu(e)</li>
            <li>• Préparez un cadeau selon ses préférences</li>
            <li>• Échangez les cadeaux lors de la remise !</li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ParticipantForm;