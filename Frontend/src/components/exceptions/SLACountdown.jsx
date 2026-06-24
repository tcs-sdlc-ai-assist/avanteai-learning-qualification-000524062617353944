import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * Calculate the time remaining between now and a deadline.
 * @param {string} deadline - ISO date string
 * @returns {{ totalMs: number, days: number, hours: number, minutes: number, seconds: number, overdue: boolean }}
 */
function calcRemaining(deadline) {
  const diff = new Date(deadline).getTime() - Date.now();
  const overdue = diff <= 0;
  const abs = Math.abs(diff);

  const days = Math.floor(abs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((abs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((abs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((abs % (1000 * 60)) / 1000);

  return { totalMs: diff, days, hours, minutes, seconds, overdue };
}

/**
 * Format remaining time for display.
 * Shows seconds only when less than 1 hour remains.
 */
function formatDisplay(remaining) {
  const { days, hours, minutes, seconds, overdue } = remaining;

  if (overdue) {
    return 'OVERDUE';
  }

  const totalHours = days * 24 + hours;

  if (totalHours >= 1) {
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    }
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m ${seconds}s`;
}

/**
 * Build a full aria-label string.
 */
function buildAriaLabel(remaining) {
  const { days, hours, minutes, seconds, overdue } = remaining;

  if (overdue) {
    const parts = [];
    if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
    if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
    if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
    if (seconds > 0) parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);
    return `Overdue by ${parts.join(' ') || '0 seconds'}`;
  }

  const parts = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
  if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
  if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
  if (seconds > 0) parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);
  return `${parts.join(' ') || '0 seconds'} remaining`;
}

const colorStyles = {
  green: 'text-emerald-700',
  amber: 'text-amber-600',
  red: 'text-red-600',
  darkRed: 'text-red-800 font-semibold',
};

/**
 * Determine color tier based on remaining time.
 */
function getColorTier(totalMs) {
  if (totalMs <= 0) return 'darkRed';
  const hours = totalMs / (1000 * 60 * 60);
  if (hours < 4) return 'red';
  if (hours < 24) return 'amber';
  return 'green';
}

function SLACountdown({ deadline }) {
  const [remaining, setRemaining] = useState(() => calcRemaining(deadline));

  useEffect(() => {
    setRemaining(calcRemaining(deadline));

    const intervalId = setInterval(() => {
      setRemaining(calcRemaining(deadline));
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [deadline]);

  const tier = getColorTier(remaining.totalMs);
  const display = formatDisplay(remaining);
  const ariaLabel = buildAriaLabel(remaining);

  return (
    <span
      className={clsx('inline-flex items-center text-sm font-mono', colorStyles[tier])}
      aria-label={ariaLabel}
      role="timer"
    >
      {display}
    </span>
  );
}

SLACountdown.propTypes = {
  deadline: PropTypes.string.isRequired,
};

export default SLACountdown;
