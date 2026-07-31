import React from 'react';

interface RescueBannerProps {
  failedAddRows: number;
  addRowsUsed: number;
  maxAddRows: number;
}

export const RescueBanner: React.FC<RescueBannerProps> = ({ failedAddRows, addRowsUsed, maxAddRows }) => {
  if (failedAddRows < 2 || addRowsUsed >= maxAddRows) return null;

  return (
    <div style={styles.container}>
      <span style={styles.icon}>⚡</span>
      <div style={styles.textContainer}>
        <div style={styles.title}>RESCUE MECHANIC PRIMED!</div>
        <div style={styles.description}>
          You pressed Add Row twice without a match. Next Add Row (+) will inject instant helper matches into the board!
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: '#7c2d12',
    border: '1px solid #f97316',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: 800,
    color: '#ffedd5',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 11,
    color: '#fdba74',
    marginTop: 2,
  },
};
