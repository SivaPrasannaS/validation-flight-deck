import React, { useCallback, useEffect, useRef, useState } from 'react';
import SignalMetric from './SignalMetric';
import './FormLifecycleStudio.css';

const phaseGuide = {
  mounting: {
    legacy: 'componentDidMount',
    modern: 'useEffect(() => { connectPreview(); }, [])',
    focus: 'Mounting happens when the preview card appears for the first time.',
    note: 'The lifecycle preview mounted with the starter form values.',
    label: 'Preview connected',
  },
  updating: {
    legacy: 'componentDidUpdate',
    modern: 'useEffect(() => { syncPreview(summary); }, [summary])',
    focus: 'Updating happens when form state or captured DOM values change without removing the preview.',
    note: null,
    label: 'Preview syncing',
  },
  unmounting: {
    legacy: 'componentWillUnmount',
    modern: 'return () => { disconnectPreview(); }',
    focus: 'Cleanup happens when the preview leaves the tree and removes its listeners.',
    note: 'The lifecycle preview closed and cleaned up before leaving the screen.',
    label: 'Preview packed away',
  },
};

function LifecyclePreview({ controlledDraft, capturedDraft, submitReceipt, lifecycleToken, onLifecycleEvent }) {
  const skipInitialUpdate = useRef(true);

  useEffect(() => {
    onLifecycleEvent(
      'mounting',
      phaseGuide.mounting.legacy,
      phaseGuide.mounting.modern,
      phaseGuide.mounting.note
    );

    return () => {
      onLifecycleEvent(
        'unmounting',
        phaseGuide.unmounting.legacy,
        phaseGuide.unmounting.modern,
        phaseGuide.unmounting.note
      );
    };
  }, [onLifecycleEvent]);

  useEffect(() => {
    if (skipInitialUpdate.current) {
      skipInitialUpdate.current = false;
      return;
    }

    onLifecycleEvent(
      'updating',
      phaseGuide.updating.legacy,
      phaseGuide.updating.modern,
      `The preview updated after a form change for ${controlledDraft.name || 'this learner'}.`
    );
  }, [
    controlledDraft.name,
    controlledDraft.topic,
    capturedDraft.note,
    submitReceipt,
    lifecycleToken,
    onLifecycleEvent,
  ]);

  return (
    <article className="flight-preview" aria-label="live lifecycle preview">
      <div className="flight-preview__header">
        <div>
          <p className="flight-preview__eyebrow">Live preview</p>
          <h3>{controlledDraft.name || 'Waiting for learner name'}</h3>
        </div>
        <span className="flight-preview__tag">{submitReceipt ? 'Submitted' : 'Draft'}</span>
      </div>

      <dl className="flight-preview__facts">
        <div>
          <dt>Topic</dt>
          <dd>{controlledDraft.topic || 'Choose a topic'}</dd>
        </div>
        <div>
          <dt>DOM snapshot</dt>
          <dd>{capturedDraft.note || 'No draft captured yet'}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{submitReceipt ? 'Saved' : 'Not saved yet'}</dd>
        </div>
      </dl>
    </article>
  );
}

function FormLifecycleStudio() {
  const [controlledDraft, setControlledDraft] = useState({
    name: 'Lena Hart',
    topic: 'Controlled components',
  });
  const [capturedDraft, setCapturedDraft] = useState({
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [submitReceipt, setSubmitReceipt] = useState(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const [currentPhase, setCurrentPhase] = useState('mounting');
  const [activeLegacy, setActiveLegacy] = useState(phaseGuide.mounting.legacy);
  const [activeModern, setActiveModern] = useState(phaseGuide.mounting.modern);
  const [activeFocus, setActiveFocus] = useState(phaseGuide.mounting.focus);
  const [latestLifecycleNote, setLatestLifecycleNote] = useState(phaseGuide.mounting.note);
  const [visitCount, setVisitCount] = useState(0);
  const [updateCount, setUpdateCount] = useState(0);
  const [cleanupCount, setCleanupCount] = useState(0);
  const [submitCount, setSubmitCount] = useState(0);

  const noteRef = useRef(null);
  const recordLifecycleEvent = useCallback((phase, legacy, modern, note) => {
    setCurrentPhase(phase);
    setActiveLegacy(legacy);
    setActiveModern(modern);
    setActiveFocus(phaseGuide[phase].focus);
    setLatestLifecycleNote(note);

    if (phase === 'mounting') {
      setVisitCount((count) => count + 1);
    }

    if (phase === 'updating') {
      setUpdateCount((count) => count + 1);
    }

    if (phase === 'unmounting') {
      setCleanupCount((count) => count + 1);
    }
  }, []);

  function readDomDraft() {
    return {
      note: noteRef.current.value.trim(),
    };
  }

  function handleControlledChange(event) {
    const { name, value } = event.target;

    setControlledDraft((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleCaptureDraft() {
    setCapturedDraft(readDomDraft());
  }

  function validateSubmission(uncontrolledDraft) {
    const nextErrors = {};

    if (controlledDraft.name.trim().length < 3) {
      nextErrors.name = 'Learner name must have at least 3 characters.';
    }

    if (uncontrolledDraft.note.length < 12) {
      nextErrors.note = 'Flight note must have at least 12 characters.';
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const uncontrolledDraft = readDomDraft();
    const nextErrors = validateSubmission(uncontrolledDraft);

    setCapturedDraft(uncontrolledDraft);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitReceipt(null);
      return;
    }

    setErrors({});
    setSubmitReceipt({
      learner: controlledDraft.name,
      topic: controlledDraft.topic || 'Controlled components',
    });
    setSubmitCount((count) => count + 1);
  }

  function handleTogglePreview() {
    setIsPreviewVisible((visible) => !visible);
  }

  return (
    <form className="flight-studio" onSubmit={handleSubmit}>
      <section className="flight-studio__grid" aria-label="form flight deck">
        <article className="flight-card flight-card--form" aria-label="form lesson card">
          <div className="flight-card__heading">
            <p className="flight-card__eyebrow">Form lesson</p>
            <h2>One simple form shows both controlled and uncontrolled behavior.</h2>
          </div>

          <label className="flight-field">
            <span>Learner name</span>
            <input
              aria-label="controlled learner name"
              name="name"
              value={controlledDraft.name}
              onChange={handleControlledChange}
            />
          </label>

          <label className="flight-field">
            <span>Topic focus</span>
            <select
              aria-label="controlled topic focus"
              name="topic"
              value={controlledDraft.topic}
              onChange={handleControlledChange}
            >
              <option value="">Select one topic</option>
              <option value="Controlled components">Controlled components</option>
              <option value="Uncontrolled refs">Uncontrolled refs</option>
              <option value="Submit handling">Submit handling</option>
            </select>
          </label>

          <article className="state-lens" aria-label="state mirror lens">
            <span>State mirror</span>
            <strong>{controlledDraft.name}</strong>
            <p>{controlledDraft.topic}</p>
          </article>

          <label className="flight-field">
            <span>Practice note</span>
            <textarea
              ref={noteRef}
              aria-label="uncontrolled flight note"
              defaultValue="Observe how the DOM keeps this note until a ref reads it."
              rows={4}
            />
          </label>

          <div className="flight-actions">
            <button type="button" onClick={handleCaptureDraft}>
              Capture DOM draft
            </button>
          </div>

          <article className="snapshot-card" aria-label="captured dom snapshot">
            <span>Captured snapshot</span>
            <strong>{capturedDraft.note || 'No draft captured yet'}</strong>
            <p>Uncontrolled text only changes here after capture or submit.</p>
          </article>

          <div className="flight-card__heading flight-card__heading--spread">
            <div>
              <p className="flight-card__eyebrow">Submit rules</p>
              <h2>Two short checks before submit</h2>
            </div>
          </div>

          <ul className="rule-list">
            <li>Name needs at least 3 characters.</li>
            <li>Flight note needs at least 12 characters.</li>
          </ul>

          <div className="error-board" aria-label="validation error board">
            {Object.keys(errors).length === 0 ? (
              <p className="success-hint">No validation errors yet. Submit to test the rules.</p>
            ) : (
              Object.values(errors).map((message) => (
                <p key={message} className="error-chip">
                  {message}
                </p>
              ))
            )}
          </div>

          <div className="submit-strip">
            <button type="submit">Submit flight form</button>
            {submitReceipt ? (
              <p className="submit-receipt" aria-label="submit receipt">
                Saved {submitReceipt.learner} for {submitReceipt.topic}.
              </p>
            ) : (
              <p className="submit-placeholder">Submit handling keeps errors visible until every rule passes.</p>
            )}
          </div>
        </article>

        <article className="flight-card flight-card--lifecycle" aria-label="lifecycle radar">
          <div className="flight-card__heading flight-card__heading--spread">
            <div>
              <p className="flight-card__eyebrow">Lifecycle mapping</p>
              <h2>{phaseGuide[currentPhase].label}</h2>
            </div>
            <button type="button" className="button-ghost" onClick={handleTogglePreview}>
              {isPreviewVisible ? 'Hide preview' : 'Show preview'}
            </button>
          </div>

          <div className="mapping-panel" aria-label="active lifecycle mapping">
            <section>
              <span>Class lifecycle</span>
              <strong>{activeLegacy}</strong>
            </section>
            <section>
              <span>Modern practice</span>
              <strong>{activeModern}</strong>
            </section>
          </div>

          <blockquote className="focus-note">{activeFocus}</blockquote>

          {isPreviewVisible ? (
            <LifecyclePreview
              key={previewKey}
              controlledDraft={controlledDraft}
              capturedDraft={capturedDraft}
              submitReceipt={submitReceipt}
              lifecycleToken={submitCount}
              onLifecycleEvent={recordLifecycleEvent}
            />
          ) : (
            <article className="preview-storage" aria-label="archived lifecycle preview">
              <p className="flight-preview__eyebrow">Preview stored</p>
              <h3>The preview card is hidden, so cleanup already ran.</h3>
              <p>Bring it back to mount the card again and replay the lifecycle mapping.</p>
            </article>
          )}

          <article className="lifecycle-note" aria-label="latest lifecycle note">
            <span>Latest lifecycle note</span>
            <p>{latestLifecycleNote}</p>
          </article>
        </article>
      </section>

      <section className="status-grid" aria-label="flight deck metrics">
        <SignalMetric label="Visits" value={visitCount} tone="mounting" />
        <SignalMetric label="Updates" value={updateCount} tone="updating" />
        <SignalMetric label="Cleanups" value={cleanupCount} tone="unmounting" />
        <SignalMetric label="Submissions" value={submitCount} tone="submit" />
      </section>
    </form>
  );
}

export default FormLifecycleStudio;