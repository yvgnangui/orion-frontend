import "./globals.css";

export const metadata = {
  title: "Orion International — CRM & Facturation",
  description: "Gestion des clients, commandes et facturation pour Orion International.",
  manifest: "/manifest.json",
  themeColor: "#00367D",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
