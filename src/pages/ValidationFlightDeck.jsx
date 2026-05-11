import React from 'react';
import FormLifecycleStudio from '../components/FormLifecycleStudio';
import './ValidationFlightDeck.css';

function ValidationFlightDeck() {
  return (
    <main className="flight-deck-page">
      <section className="flight-deck-page__intro">
        <p className="flight-deck-page__eyebrow">Validation flight deck</p>
        <h1>React forms, validation, and lifecycle thinking in one simple lab.</h1>
        <p className="flight-deck-page__copy">
          Use one small form to compare controlled and uncontrolled inputs, trigger two simple validation
          rules, and watch the preview mount, update, and clean up.
        </p>
      </section>

      <FormLifecycleStudio />
    </main>
  );
}

export default ValidationFlightDeck;