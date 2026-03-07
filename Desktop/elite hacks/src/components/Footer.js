import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <div className={styles.footerLogo}>
              🌾 Krishi<span className={styles.footerLogoGreen}>Saathi</span>
            </div>
            <p className={styles.footerDesc}>
              Empowering Indian farmers with intelligent crop guidance, community support,
              real-time market prices, and logistics connectivity. Built with ❤️ for Bharat.
            </p>
          </div>

          <div className={styles.footerCol}>
            <h4>Modules</h4>
            <Link href="/crops">Crop Library</Link>
            <Link href="/community">Community Q&A</Link>
            <Link href="/mandi">Mandi Rates</Link>
            <Link href="/transport">Transport</Link>
          </div>

          <div className={styles.footerCol}>
            <h4>Resources</h4>
            <Link href="#">Best Practices</Link>
            <Link href="#">Fertilizer Guide</Link>
            <Link href="#">Pest Control</Link>
            <Link href="#">Weather Advisory</Link>
          </div>

          <div className={styles.footerCol}>
            <h4>Support</h4>
            <Link href="#">Help Center</Link>
            <Link href="#">Contact Us</Link>
            <Link href="#">Report a Bug</Link>
            <Link href="#">Feedback</Link>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <span>© 2026 KrishiSaathi. Made for Indian Farmers.</span>
          <div className={styles.footerSocials}>
            <span>🌐 Built at Hackathon 2026</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
