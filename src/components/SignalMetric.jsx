import React from 'react';

function SignalMetric({ label, value, tone }) {
  return (
    <article className={`status-stamp status-stamp--${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default SignalMetric;