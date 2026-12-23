import Link from 'next/link';
import styles from './Wordmark.module.css';

type WordmarkProps = {
  variant?: 'header' | 'footer' | 'dashboard' | 'auth';
};

export default function Wordmark({ variant = 'header' }: WordmarkProps) {
  return (
    <Link href="/" aria-label="WROTEIT" className={`${styles.wordmark} ${styles[variant]}`}>
      WROTE<span>IT</span>
    </Link>
  );
}
