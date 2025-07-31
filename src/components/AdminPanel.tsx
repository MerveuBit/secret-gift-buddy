import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Users, Shuffle, Trash2, Download, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Participant {
  id: string;
  name: string;
  email: string;
  preferences: string;
  registeredAt: Date;
}

const AdminPanel = () => {
  const [participants] = useState<Participant[]>([
    {
      id: "1",
      name: "Alice Martin",
      email: "alice.martin@email.com",
      preferences: "J'aime la lecture, surtout les romans fantastiques et les livres de développement personnel.",
      registeredAt: new Date("2024-01-15")
    },
    {
      id: "2", 
      name: "Bob Dupont",
      email: "bob.dupont@email.com",
      preferences: "Passionné de musique (rock, jazz) et de cuisine. J'adore aussi les gadgets tech.",
      registeredAt: new Date("2024-01-16")
    },
    {
      id: "3",
      name: "Claire Rousseau", 
      email: "claire.rousseau@email.com",
      preferences: "Sport (yoga, course à pied), thé, et tout ce qui est écologique et durable.",
      registeredAt: new Date("2024-01-17")
    }
  ]);

  const [drawCompleted, setDrawCompleted] = useState(false);
  const { toast } = useToast();

  const handleStartDraw = () => {
    if (participants.length < 3) {
      toast({
        title: "Pas assez de participants",
        description: "Il faut au moins 3 participants pour effectuer le tirage.",
        variant: "destructive"
      });
      return;
    }

    setDrawCompleted(true);
    toast({
      title: "Tirage effectué ! 🎉",
      description: "Tous les participants ont reçu leur attribution par email.",
    });
  };

  const handleReset = () => {
    setDrawCompleted(false);
    toast({
      title: "Données réinitialisées",
      description: "Le tirage a été annulé et les données effacées.",
    });
  };

  const handleExportData = () => {
    toast({
      title: "Export en cours...",
      description: "Les données des participants sont en cours d'export.",
    });
  };

  const handleSendReminder = () => {
    toast({
      title: "Rappels envoyés",
      description: "Un email de rappel a été envoyé à tous les participants.",
    });
  };

  return (
    <section className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-hero bg-clip-text text-transparent">
            Interface Administrateur
          </h2>
          <p className="text-muted-foreground">
            Gérez les participants et lancez le tirage au sort
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-card bg-gradient-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Participants</p>
                  <p className="text-3xl font-bold text-primary">{participants.length}</p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card bg-gradient-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Statut du tirage</p>
                  <p className="text-lg font-semibold">
                    {drawCompleted ? (
                      <Badge variant="default" className="bg-secondary">Effectué</Badge>
                    ) : (
                      <Badge variant="outline">En attente</Badge>
                    )}
                  </p>
                </div>
                <Shuffle className="h-8 w-8 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card bg-gradient-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Emails envoyés</p>
                  <p className="text-3xl font-bold text-accent">{drawCompleted ? participants.length : 0}</p>
                </div>
                <Mail className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <Card className="shadow-card bg-gradient-card mb-8">
          <CardHeader>
            <CardTitle>Actions administrateur</CardTitle>
            <CardDescription>
              Gérez le tirage au sort et les notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button 
                variant="festive" 
                onClick={handleStartDraw}
                disabled={drawCompleted || participants.length < 3}
              >
                <Shuffle className="mr-2" />
                {drawCompleted ? "Tirage effectué" : "Lancer le tirage"}
              </Button>

              <Button variant="secondary" onClick={handleSendReminder}>
                <Mail className="mr-2" />
                Envoyer rappel
              </Button>

              <Button variant="outline" onClick={handleExportData}>
                <Download className="mr-2" />
                Exporter données
              </Button>

              <Button variant="destructive" onClick={handleReset}>
                <Trash2 className="mr-2" />
                Réinitialiser
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Participants List */}
        <Card className="shadow-card bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Liste des participants ({participants.length})
            </CardTitle>
            <CardDescription>
              Participants inscrits à l'échange de cadeaux
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {participants.map((participant, index) => (
                <div key={participant.id}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-background/50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{participant.name}</h4>
                      <p className="text-sm text-muted-foreground">{participant.email}</p>
                      {participant.preferences && (
                        <p className="text-sm text-muted-foreground mt-1 italic">
                          "{participant.preferences}"
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="mb-2">
                        Inscrit le {participant.registeredAt.toLocaleDateString()}
                      </Badge>
                      {drawCompleted && (
                        <div>
                          <Badge variant="default" className="bg-secondary text-secondary-foreground">
                            Attribution envoyée
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                  {index < participants.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
              
              {participants.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun participant inscrit pour le moment</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default AdminPanel;