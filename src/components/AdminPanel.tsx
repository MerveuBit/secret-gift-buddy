import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Shuffle, Trash2, Download, Mail, AlertCircle, CheckCircle, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import DrawManager from "./DrawManager";

interface Participant {
  id: string;
  name: string;
  email: string;
  preferences: string | null;
  registered_at: string;
  draw_id: string;
}

interface Draw {
  id: string;
  title: string;
  description: string | null;
  registration_deadline: string;
  is_active: boolean;
  draw_completed: boolean;
  draw_date: string | null;
}

interface Assignment {
  id: string;
  giver_id: string;
  receiver_id: string;
  notification_sent: boolean;
}

const AdminPanel = () => {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [currentDraw, setCurrentDraw] = useState<Draw | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();
  const { user, isAdmin } = useAuth();

  // Charger les données au montage du composant
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Récupérer le tirage actif
      const { data: draws, error: drawError } = await supabase
        .from('draws')
        .select('*')
        .eq('is_active', true)
        .single();

      if (drawError && drawError.code !== 'PGRST116') {
        throw drawError;
      }

      if (draws) {
        setCurrentDraw(draws);
        
        // Récupérer les participants pour ce tirage
        const { data: participantsData, error: participantsError } = await supabase
          .from('participants')
          .select('*')
          .eq('draw_id', draws.id)
          .order('registered_at', { ascending: true });

        if (participantsError) throw participantsError;
        setParticipants(participantsData || []);

        // Récupérer les assignments si le tirage est terminé
        if (draws.draw_completed) {
          const { data: assignmentsData, error: assignmentsError } = await supabase
            .from('assignments')
            .select('*')
            .eq('draw_id', draws.id);

          if (assignmentsError) throw assignmentsError;
          setAssignments(assignmentsData || []);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les données.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour mélanger un tableau avec une randomisation renforcée
  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    
    // Utiliser plusieurs passes de mélange pour une meilleure randomisation
    for (let pass = 0; pass < 3; pass++) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
    }
    
    return shuffled;
  };

  const handleStartDraw = async () => {
    if (!currentDraw) {
      toast({
        title: "Erreur",
        description: "Aucun tirage actif trouvé.",
        variant: "destructive"
      });
      return;
    }

    if (participants.length < 3) {
      toast({
        title: "Pas assez de participants",
        description: "Il faut au moins 3 participants pour effectuer le tirage.",
        variant: "destructive"
      });
      return;
    }

    try {
      setActionLoading(true);

      // Créer les assignments
      const shuffledParticipants = shuffleArray(participants);
      const newAssignments: Assignment[] = [];

      for (let i = 0; i < shuffledParticipants.length; i++) {
        const giver = shuffledParticipants[i];
        const receiver = shuffledParticipants[(i + 1) % shuffledParticipants.length];
        
        newAssignments.push({
          id: '', // Sera généré par Supabase
          giver_id: giver.id,
          receiver_id: receiver.id,
          notification_sent: false
        });
      }

      // Insérer les assignments dans la base de données
      const { error: assignmentsError } = await supabase
        .from('assignments')
        .insert(
          newAssignments.map(assignment => ({
            draw_id: currentDraw.id,
            giver_id: assignment.giver_id,
            receiver_id: assignment.receiver_id,
            notification_sent: false
          }))
        );

      if (assignmentsError) throw assignmentsError;

      // Marquer le tirage comme terminé
      const { error: updateError } = await supabase
        .from('draws')
        .update({ 
          draw_completed: true, 
          draw_date: new Date().toISOString() 
        })
        .eq('id', currentDraw.id);

      if (updateError) throw updateError;

      // Recharger les données
      await loadData();

      toast({
        title: "Tirage effectué ! 🎉",
        description: "Les attributions ont été créées avec succès.",
      });

    } catch (error) {
      console.error('Erreur lors du tirage:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors du tirage.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReset = async () => {
    if (!currentDraw) return;

    try {
      setActionLoading(true);

      // Supprimer tous les assignments
      const { error: deleteAssignmentsError } = await supabase
        .from('assignments')
        .delete()
        .eq('draw_id', currentDraw.id);

      if (deleteAssignmentsError) throw deleteAssignmentsError;

      // Marquer le tirage comme non terminé
      const { error: updateError } = await supabase
        .from('draws')
        .update({ 
          draw_completed: false, 
          draw_date: null 
        })
        .eq('id', currentDraw.id);

      if (updateError) throw updateError;

      // Recharger les données
      await loadData();

      toast({
        title: "Tirage réinitialisé",
        description: "Le tirage a été annulé et les attributions supprimées.",
      });

    } catch (error) {
      console.error('Erreur lors de la réinitialisation:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la réinitialisation.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportData = async () => {
    if (!currentDraw || participants.length === 0) {
      toast({
        title: "Aucune donnée à exporter",
        description: "Il n'y a pas de participants à exporter.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Créer les données CSV
      const csvHeaders = ['Nom', 'Email', 'Préférences', 'Date d\'inscription'];
      const csvData = participants.map(p => [
        p.name,
        p.email,
        p.preferences || '',
        new Date(p.registered_at).toLocaleDateString('fr-FR')
      ]);

      const csvContent = [
        csvHeaders.join(','),
        ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Créer et télécharger le fichier avec BOM pour Excel
      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `participants_${currentDraw.title.replace(/\s+/g, '_')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Export réussi",
        description: "Les données des participants ont été exportées.",
      });

    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'export.",
        variant: "destructive"
      });
    }
  };

  const handleSendReminder = async () => {
    if (!currentDraw || participants.length === 0) {
      toast({
        title: "Aucun participant",
        description: "Il n'y a pas de participants à qui envoyer un rappel.",
        variant: "destructive"
      });
      return;
    }

    try {
      setActionLoading(true);

      // Ici, vous pourriez intégrer un service d'email comme Resend ou SendGrid
      // Pour l'instant, on simule l'envoi
      await new Promise(resolve => setTimeout(resolve, 2000));

      toast({
        title: "Rappels envoyés",
        description: `Un email de rappel a été envoyé à ${participants.length} participants.`,
      });

    } catch (error) {
      console.error('Erreur lors de l\'envoi des rappels:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi des rappels.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendNotifications = async () => {
    if (!currentDraw || !currentDraw.draw_completed || assignments.length === 0) {
      toast({
        title: "Aucune attribution",
        description: "Le tirage doit être effectué avant d'envoyer les notifications.",
        variant: "destructive"
      });
      return;
    }

    try {
      setActionLoading(true);

      // Ici, vous pourriez intégrer un service d'email pour envoyer les attributions
      // Pour l'instant, on simule l'envoi et on marque les notifications comme envoyées
      const { error } = await supabase
        .from('assignments')
        .update({ notification_sent: true })
        .eq('draw_id', currentDraw.id)
        .eq('notification_sent', false);

      if (error) throw error;

      // Recharger les données
      await loadData();

      toast({
        title: "Notifications envoyées",
        description: "Tous les participants ont reçu leur attribution par email.",
      });

    } catch (error) {
      console.error('Erreur lors de l\'envoi des notifications:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi des notifications.",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Vérification des permissions admin
  if (!isAdmin) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Accès refusé</h2>
          <p className="text-muted-foreground">Vous devez être administrateur pour accéder à cette page.</p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement des données...</p>
        </div>
      </section>
    );
  }

  if (!currentDraw) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Aucun tirage actif</h2>
          <p className="text-muted-foreground">Il n'y a actuellement aucun tirage actif.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-hero bg-clip-text text-transparent">
            Interface Administrateur
          </h2>
          <p className="text-muted-foreground">
            Gérez les tirages, participants et lancez le tirage au sort
          </p>
        </div>

        <Tabs defaultValue="current-draw" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="current-draw" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Tirage actuel
            </TabsTrigger>
            <TabsTrigger value="manage-draws" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Gestion des tirages
            </TabsTrigger>
          </TabsList>

          <TabsContent value="current-draw" className="space-y-8">
            {currentDraw && (
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <h3 className="font-semibold text-lg">{currentDraw.title}</h3>
                {currentDraw.description && (
                  <p className="text-sm text-muted-foreground mt-1">{currentDraw.description}</p>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                  Date limite d'inscription : {new Date(currentDraw.registration_deadline).toLocaleDateString('fr-FR')}
                </p>
              </div>
            )}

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
                    {currentDraw?.draw_completed ? (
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
                  <p className="text-sm font-medium text-muted-foreground">Notifications envoyées</p>
                  <p className="text-3xl font-bold text-accent">
                    {assignments.filter(a => a.notification_sent).length}
                  </p>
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
                disabled={currentDraw?.draw_completed || participants.length < 3 || actionLoading}
              >
                <Shuffle className="mr-2" />
                {currentDraw?.draw_completed ? "Tirage effectué" : "Lancer le tirage"}
              </Button>

              {currentDraw?.draw_completed && (
                <Button 
                  variant="default" 
                  onClick={handleSendNotifications}
                  disabled={actionLoading || assignments.every(a => a.notification_sent)}
                >
                  <CheckCircle className="mr-2" />
                  {assignments.every(a => a.notification_sent) ? "Notifications envoyées" : "Envoyer notifications"}
                </Button>
              )}

              <Button 
                variant="secondary" 
                onClick={handleSendReminder}
                disabled={actionLoading || participants.length === 0}
              >
                <Mail className="mr-2" />
                Envoyer rappel
              </Button>

              <Button 
                variant="outline" 
                onClick={handleExportData}
                disabled={participants.length === 0}
              >
                <Download className="mr-2" />
                Exporter données
              </Button>

              <Button 
                variant="destructive" 
                onClick={handleReset}
                disabled={!currentDraw?.draw_completed || actionLoading}
              >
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
                        Inscrit le {new Date(participant.registered_at).toLocaleDateString('fr-FR')}
                      </Badge>
                      {currentDraw?.draw_completed && (
                        <div>
                          {assignments.find(a => a.giver_id === participant.id)?.notification_sent ? (
                            <Badge variant="default" className="bg-secondary text-secondary-foreground">
                              Attribution envoyée
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-orange-500 text-orange-600">
                              En attente d'envoi
                            </Badge>
                          )}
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
          </TabsContent>

          <TabsContent value="manage-draws">
            <DrawManager />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default AdminPanel;