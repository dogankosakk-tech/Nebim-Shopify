export const metadata = {
  title: "Delfiee Wholesale Sync Panel",
  description: "Nebim V3 – Shopify integration control panel"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin:0, fontFamily:"system-ui, sans-serif", background:"#f3f4f6" }}>
        {children}
      </body>
    </html>
  );
}