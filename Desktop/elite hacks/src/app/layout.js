import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import { FarmerProvider } from '@/context/FarmerContext';
import { DataProvider } from '@/context/DataContext';

export const metadata = {
  title: 'KrishiSaathi — Your Farming Companion',
  description: 'Farmer-first platform with crop intelligence, community Q&A, live mandi rates, and transport support. Built for Indian farmers.',
  keywords: 'farming, agriculture, crops, mandi rates, farmer, India, KrishiSaathi',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'KrishiSaathi',
  },
};

export const viewport = {
  themeColor: '#16a34a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <FarmerProvider>
          <DataProvider>
            <Navbar />
            <main style={{ paddingTop: '64px', minHeight: '100vh' }}>
              {children}
            </main>
            <Footer />
            <Chatbot />
          </DataProvider>
        </FarmerProvider>
      </body>
    </html>
  );
}
