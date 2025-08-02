import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle, Gift } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface Participant {
  id: string;
  name: string;
  email: string;
  preferences: string | null;
}

const MonAmiSecret = () => {
  const { user } = useAuth();
  const [receiver, setReceiver] = useState<Participant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAmiSecret = async () => {
      if (!user) {
        setError("Vous devez être connecté pour voir votre ami secret.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        
        // D'abord récupérer le participant ID basé sur le user ID
        const { data: participant, error: participantError } = await supabase
          .from('participants')
          .select('id')
          .eq('user_id', user.id)
          .single();
          
        if (participantError || !participant) {
          setError("Vous n'êtes pas inscrit au tirage actuel.");
          setLoading(false);
          return;
        }
        
        // Chercher l'attribution où giver_id = participant.id
        const { data: assignment, error: assignmentError } = await supabase
          .from('assignments')
          .select('receiver_id')
          .eq('giver_id', participant.id)
          .single();
          
        if (assignmentError || !assignment) {
          setError("Aucune attribution trouvée. Le tirage n'a peut-être pas encore eu lieu.");
          setLoading(false);
          return;
        }
        
        // Chercher les infos du receiver
        const { data: receiverData, error: receiverError } = await supabase
          .from('participants')
          .select('id, name, email, preferences')
          .eq('id', assignment.receiver_id)
          .single();
          
        if (receiverError || !receiverData) {
          setError("Impossible de récupérer les informations de votre ami secret.");
          setLoading(false);
          return;
        }
        
        setReceiver(receiverData);
      } catch (e) {
        setError("Erreur lors du chargement de votre ami secret.");
      } finally {
        setLoading(false);
      }
    };
    fetchAmiSecret();
  }, [user]);

  if (loading) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-xl mx-auto text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement de votre ami secret...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 px-6">
        <div className="max-w-xl mx-auto text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Erreur</h2>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </section>
    );
  }

  if (!receiver) {
    return null;
  }

  return (
    <section className="py-16 px-6">
      <div className="max-w-xl mx-auto">
        <Card className="shadow-card bg-gradient-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-6 h-6 text-primary" />
              Ton ami secret
            </CardTitle>
            <CardDescription>
              Voici la personne à qui tu dois offrir un cadeau&nbsp;:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-2">{receiver.name}</h3>
              <p className="text-muted-foreground mb-2">{receiver.email}</p>
              {receiver.preferences && (
                <p className="italic text-sm text-muted-foreground">Préférences : "{receiver.preferences}"</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default MonAmiSecret;
