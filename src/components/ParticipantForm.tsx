import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Gift, Users } from "lucide-react";

const ParticipantForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    preferences: ""
  });
  const [activeDraw, setActiveDraw] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    fetchActiveDraw();
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.user_metadata?.full_name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const fetchActiveDraw = async () => {
    try {
      const { data: draws, error } = await supabase
        .from('draws')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;
      
      if (draws && draws.length > 0) {
        setActiveDraw(draws[0]);
        
        if (user) {
          const { data: participant } = await supabase
            .from('participants')
            .select('*')
            .eq('draw_id', draws[0].id)
            .eq('user_id', user.id)
            .single();
          
          setIsRegistered(!!participant);
        }
      }
    } catch (error) {
      console.error('Error fetching active draw:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !activeDraw) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('participants')
        .insert({
          draw_id: activeDraw.id,
          user_id: user?.id || null,
          name: formData.name,
          email: formData.email,
          preferences: formData.preferences
        });

      if (error) throw error;
      
      toast({
        title: "Inscription réussie !",
        description: "Vous avez été inscrit(e) avec succès à l'échange de cadeaux.",
      });
      
      setIsRegistered(true);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Une erreur s'est produite lors de l'inscription.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!activeDraw) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-lg text-muted-foreground">
                Aucun échange de cadeaux actif pour le moment.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Gift className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-3xl">{activeDraw.title}</CardTitle>
            <CardDescription>{activeDraw.description}</CardDescription>
          </CardHeader>
          
          <CardContent>
            {!user ? (
              <div className="text-center space-y-4">
                <Users className="w-16 h-16 mx-auto text-muted-foreground" />
                <h3 className="text-xl font-semibold">Connexion requise</h3>
                <p className="text-muted-foreground">Vous devez être connecté pour participer à l'échange de cadeaux.</p>
              </div>
            ) : isRegistered ? (
              <div className="text-center space-y-4">
                <Users className="w-16 h-16 mx-auto text-green-600" />
                <h3 className="text-xl font-semibold text-green-600">Vous êtes déjà inscrit(e) !</h3>
                <p className="text-muted-foreground">Nous vous informerons par email une fois le tirage effectué.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Nom complet *</Label>
                    <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
                  </div>
                </div>
                {/* <div>
                  <Label htmlFor="preferences">Préférences</Label>
                  <Textarea id="preferences" name="preferences" value={formData.preferences} onChange={handleChange} rows={4} />
                </div> */}
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Inscription..." : "Participer à l'échange"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ParticipantForm;