export interface CertificateData {
  learnerName: string;
  courseTitle: string;
  totalStars: number;
  maxStars: number;
  totalXp: number;
  levelsCompleted: number;
}

export function downloadCompletionCertificate(data: CertificateData): void {
  const width = 1200;
  const height = 800;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep slate canvas background
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, width, height);

  // Subtle bright blue radial backlight center
  const glow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    40,
    width / 2,
    height / 2,
    540
  );
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
  glow.addColorStop(0.55, 'rgba(37, 99, 235, 0.12)');
  glow.addColorStop(1, 'rgba(9, 13, 22, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Inner card panel
  ctx.fillStyle = '#111827';
  ctx.fillRect(60, 60, width - 120, height - 120);

  // Outer & inner crisp sky-blue frames
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 60, width - 120, height - 120);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(82, 82, width - 164, height - 164);

  // Header kicker
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AGI learning portal site  ·  COMPLETION CERTIFICATE', width / 2, 155);

  // Main title
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px "Outfit", system-ui, sans-serif';
  ctx.fillText('Certificate of Completion', width / 2, 225);

  // Subtitle
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('This certifies that', width / 2, 295);

  // Learner Name
  const displayName = data.learnerName.trim() || 'AGI Explorer';
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '700 52px "Outfit", system-ui, sans-serif';
  ctx.fillText(displayName, width / 2, 368);

  // Divider line under name
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 240, 395);
  ctx.lineTo(width / 2 + 240, 395);
  ctx.stroke();

  // Completion body text
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '400 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `has successfully completed all ${data.levelsCompleted} levels of the AGI Study Game`,
    width / 2,
    450
  );
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 24px "Outfit", system-ui, sans-serif';
  ctx.fillText(`Course of Study: ${data.courseTitle}`, width / 2, 495);

  // Stats boxes row
  const stats = [
    { label: 'LEVELS CLEARED', value: `${data.levelsCompleted} / ${data.levelsCompleted}` },
    { label: 'STARS EARNED', value: `${data.totalStars} / ${data.maxStars}` },
    { label: 'TOTAL XP', value: `${data.totalXp} XP` },
  ];
  const boxWidth = 240;
  const gap = 36;
  const startX = (width - (boxWidth * 3 + gap * 2)) / 2;

  stats.forEach((stat, idx) => {
    const x = startX + idx * (boxWidth + gap);
    const y = 550;
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(x, y, boxWidth, 92);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, boxWidth, 92);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(stat.label, x + boxWidth / 2, y + 32);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText(stat.value, x + boxWidth / 2, y + 68);
  });

  // Footer date & portal mark
  const completedDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Issued on ${completedDate}  ·  AGI learning portal site`, width / 2, 695);

  const link = document.createElement('a');
  const safeSlug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  link.download = `agi-certificate-${safeSlug || 'learner'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
