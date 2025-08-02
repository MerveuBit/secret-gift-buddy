import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Calendar, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface Draw {
  id: string;
  title: string;
  description: string | null;
  registration_deadline: string;
  is_active: boolean;
  draw_completed: boolean;
  draw_date: string | null;
  created_at: string;
  participant_count?: number;
}

const DrawManager = () => {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingDraw, setEditingDraw] = useState<Draw | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    registration_deadline: ''
  });
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  useEffect(() => {
    if (isAdmin) {
      loadDraws();
    }
  }, [isAdmin]);

  const loadDraws = async () => {
    try {
      setLoading(true);
      
      // Récupérer tous les tirages avec le nombre de participants
      const { data: drawsData, error: drawsError } = await supabase
        .from('draws')
        .select(`
          *,
          participants(count)
        `)
        .order('created_at', { ascending: false });

      if (drawsError) throw drawsError;

      // Transformer les données pour inclure le nombre de participants
      const drawsWithCount = drawsData?.map(draw => ({
        ...draw,
        participant_count: draw.participants?.[0]?.count || 0
      })) || [];

      setDraws(drawsWithCount);
    } catch (error) {
      console.error('Erreur lors du chargement des tirages:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les tirages.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.registration_deadline) {
      toast({
        title: "Champs requis",
        description: "Le titre et la date limite sont obligatoires.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (editingDraw) {
        // Modifier un tirage existant
        const { error } = await supabase
          .from('draws')
          .update({
            title: formData.title,
            description: formData.description || null,
            registration_deadline: formData.registration_deadline
          })
          .eq('id', editingDraw.id);

        if (error) throw error;

        toast({
          title: "Tirage modifié",
          description: "Le tirage a été modifié avec succès."
        });
      } else {
        // Créer un nouveau tirage
        const { error } = await supabase
          .from('draws')
          .insert({
            title: formData.title,
            description: formData.description || null,
            registration_deadline: formData.registration_deadline,
            is_active: true
          });

        if (error) throw error;

        toast({
          title: "Tirage créé",
          description: "Le nouveau tirage a été créé avec succès."
        });
      }

      // Réinitialiser le formulaire et fermer le dialog
      setFormData({ title: '', description: '', registration_deadline: '' });
      setIsCreateDialogOpen(false);
      setEditingDraw(null);
      
      // Recharger les tirages
      await loadDraws();

    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la sauvegarde.",
        variant: "destructive"
      });
    }
  };

  const handleEdit = (draw: Draw) => {
    setEditingDraw(draw);
    setFormData({
      title: draw.title,
      description: draw.description || '',
      registration_deadline: draw.registration_deadline.split('T')[0] // Format pour input date
    });
    setIsCreateDialogOpen(true);
  };

  const handleDelete = async (drawId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce tirage ? Cette action est irréversible.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('draws')
        .delete()
        .eq('id', drawId);

      if (error) throw error;

      toast({
        title: "Tirage supprimé",
        description: "Le tirage a été supprimé avec succès."
      });

      await loadDraws();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression.",
        variant: "destructive"
      });
    }
  };

  const toggleDrawStatus = async (draw: Draw) => {
    try {
      const { error } = await supabase
        .from('draws')
        .update({ is_active: !draw.is_active })
        .eq('id', draw.id);

      if (error) throw error;

      toast({
        title: draw.is_active ? "Tirage désactivé" : "Tirage activé",
        description: `Le tirage a été ${draw.is_active ? 'désactivé' : 'activé'} avec succès.`
      });

      await loadDraws();
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors du changement de statut.",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', registration_deadline: '' });
    setEditingDraw(null);
  };

  if (!isAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2 text-muted-foreground">Chargement des tirages...</p>
      </div>
    );
  }

  return (
    <Card className="shadow-card bg-gradient-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Gestion des tirages
            </CardTitle>
            <CardDescription>
              Créez et gérez les tirages au sort
            </CardDescription>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
            setIsCreateDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button variant="festive">
                <Plus className="w-4 h-4 mr-2" />
                Nouveau tirage
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingDraw ? 'Modifier le tirage' : 'Créer un nouveau tirage'}
                </DialogTitle>
                <DialogDescription>
                  {editingDraw 
                    ? 'Modifiez les informations du tirage.'
                    : 'Créez un nouveau tirage au sort pour vos participants.'
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Titre *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Ex: Échange de cadeaux de Noël 2024"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Description optionnelle du tirage..."
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="deadline">Date limite d'inscription *</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.registration_deadline}
                      onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" variant="festive">
                    {editingDraw ? 'Modifier' : 'Créer'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {draws.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Aucun tirage créé pour le moment</p>
          </div>
        ) : (
          <div className="space-y-4">
            {draws.map((draw) => (
              <div key={draw.id} className="p-4 bg-background/50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-foreground">{draw.title}</h4>
                      <Badge variant={draw.is_active ? "default" : "secondary"}>
                        {draw.is_active ? "Actif" : "Inactif"}
                      </Badge>
                      {draw.draw_completed && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Terminé
                        </Badge>
                      )}
                    </div>
                    {draw.description && (
                      <p className="text-sm text-muted-foreground mb-2">{draw.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Limite: {new Date(draw.registration_deadline).toLocaleDateString('fr-FR')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {draw.participant_count} participants
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleDrawStatus(draw)}
                      disabled={draw.draw_completed}
                    >
                      {draw.is_active ? "Désactiver" : "Activer"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(draw)}
                      disabled={draw.draw_completed}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(draw.id)}
                      disabled={draw.draw_completed || draw.participant_count > 0}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DrawManager;