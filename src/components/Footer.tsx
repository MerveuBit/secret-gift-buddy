import { Heart, Gift, Mail } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-r from-primary/5 to-secondary/5 border-t border-border/40">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-gradient-primary p-2 rounded-lg shadow-festive">
                <Gift className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
                Ami(e) Inconnu(e)
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-4">
              Une application simple et sécurisée pour organiser vos échanges de cadeaux 
              anonymes entre étudiants, même à distance.
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              Made with <Heart className="w-3 h-3 text-primary mx-1" /> for students
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Fonctionnalités</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Inscription simple et rapide</li>
              <li>• Tirage au sort automatique</li>
              <li>• Notifications par email</li>
              <li>• Interface administrateur</li>
              <li>• Anonymat garanti</li>
              <li>• Compatible mobile et desktop</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Support</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>support@ami-inconnu.fr</span>
              </div>
              <div className="text-sm text-muted-foreground">
                <p className="mb-2">Besoin d'aide ?</p>
                <p>Contactez l'organisateur de votre groupe pour toute question concernant votre échange de cadeaux.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border/40 text-center">
          <p className="text-xs text-muted-foreground">
            © 2025 Ami(e) Inconnu(e). Application développée pour faciliter les échanges de cadeaux entre étudiants.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;