import React, { useState } from 'react';

export const PulseFitMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="9" fill="#181c24" />
    <rect x="0.75" y="0.75" width="34.5" height="34.5" rx="8.25" stroke="#ccff80" strokeOpacity="0.28" strokeWidth="1.5" />
    <path
      d="M7 19.5H12.2L15.2 11.5L19.4 25L22.6 16.5L24.8 19.5H29"
      stroke="#ccff80"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="29" cy="19.5" r="2" fill="#4cd7f6" />
  </svg>
);

export const AthleteAvatar: React.FC<{
  src?: string;
  alt?: string;
  sizeClass?: string;
}> = ({ src, alt = 'Atleta', sizeClass = 'w-8 h-8' }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src && failedSrc === src);

  const initials =
    alt
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'PF';

  if (!src || failed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-surface-container-highest border border-primary/30 flex items-center justify-center font-display text-xs font-bold text-primary shrink-0`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`${sizeClass} rounded-full object-cover object-top border border-primary/30 shrink-0`}
    />
  );
};

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-lowest flex flex-col items-center justify-center p-4 text-center">
        <span className="material-symbols-outlined text-primary text-[28px] mb-1">
          fitness_center
        </span>
        {fallbackTitle && (
          <span className="font-display text-xs text-on-surface-variant">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
