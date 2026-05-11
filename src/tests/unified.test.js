import fs from 'fs';
import path from 'path';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

const stripCssComments = (cssText) => cssText.replace(/\/\*[\s\S]*?\*\//g, '');
const SRC_ROOT = path.resolve(__dirname, '..');

function readTextFile(relativePath, transform = (value) => value) {
  try {
    const resolvedPath = path.resolve(SRC_ROOT, relativePath);
    return {
      exists: true,
      content: transform(fs.readFileSync(resolvedPath, 'utf8')),
    };
  } catch (error) {
    return {
      exists: false,
      content: '',
      error,
    };
  }
}

function expectFileContent(relativePath, transform) {
  const file = readTextFile(relativePath, transform);
  expect(file.exists).toBe(true);
  return file.content;
}

function getStatusStamp(stats, label) {
  return within(stats).getByText(new RegExp(`^${label}$`, 'i')).closest('.status-stamp');
}

describe('validation_flight_deck_contract', () => {
  function renderApp() {
    return render(<App />);
  }

  describe('structure_based_cases', () => {
    test('renders_the_main_project_heading', () => {
      renderApp();

      expect(
        screen.getByRole('heading', {
          name: /react forms, validation, and lifecycle thinking in one simple lab/i,
        })
      ).toBeInTheDocument();
    });

    test('renders_the_short_intro_copy', () => {
      renderApp();

      expect(screen.getByText(/trigger two simple validation rules/i)).toBeInTheDocument();
    });

    test('renders_the_form_lesson_and_lifecycle_cards', () => {
      renderApp();

      expect(screen.getByLabelText(/form lesson card/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/lifecycle radar/i)).toBeInTheDocument();
    });

    test('renders_the_mapping_preview_snapshot_and_metrics_sections', () => {
      renderApp();

      expect(screen.getByLabelText(/active lifecycle mapping/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/latest lifecycle note/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/flight deck metrics/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/live lifecycle preview/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/captured dom snapshot/i)).toBeInTheDocument();
    });

    test('keeps_only_components_pages_and_tests_as_src_folders', () => {
      const srcEntries = fs.readdirSync(SRC_ROOT, { withFileTypes: true });
      const folderNames = srcEntries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();

      expect(folderNames).toEqual(['components', 'pages', 'tests']);
    });

    test('keeps_app_page_and_component_import_responsibilities_clear', () => {
      const appSource = expectFileContent('App.js');
      const indexSource = expectFileContent('index.js');
      const pageSource = expectFileContent('pages/ValidationFlightDeck.jsx');
      const studioSource = expectFileContent('components/FormLifecycleStudio.jsx');

      expect(appSource).toContain("import ValidationFlightDeck from './pages/ValidationFlightDeck';");
      expect(indexSource).toContain("import './index.css';");
      expect(pageSource).toContain("import FormLifecycleStudio from '../components/FormLifecycleStudio';");
      expect(studioSource).toContain('function LifecyclePreview');
      expect(studioSource).toContain('const recordLifecycleEvent = useCallback');
    });

    test('renders_four_metric_stamps', () => {
      renderApp();
      const metrics = screen.getByLabelText(/flight deck metrics/i);

      expect(within(metrics).getAllByRole('article')).toHaveLength(4);
    });

  });

  describe('css_based_cases', () => {
    test('defines_the_flight_deck_color_tokens_in_index_css', () => {
      const indexCss = expectFileContent('index.css', stripCssComments);

      expect(indexCss).toContain('--navy: #0c1b2a;');
      expect(indexCss).toContain('--mint: #8be4c1;');
    });

    test('keeps_the_global_box_sizing_reset', () => {
      const indexCss = expectFileContent('index.css', stripCssComments);

      expect(indexCss).toContain('*::before');
      expect(indexCss).toContain('box-sizing: border-box;');
    });

    test('styles_the_intro_layout_and_width', () => {
      const pageCss = expectFileContent('pages/ValidationFlightDeck.css', stripCssComments);

      expect(pageCss).toContain('width: min(1180px, calc(100% - 1.5rem));');
      expect(pageCss).toContain('.flight-deck-page__intro {');
      expect(pageCss).toContain('gap: 12px;');
    });

    test('styles_the_intro_heading_and_glow', () => {
      const pageCss = expectFileContent('pages/ValidationFlightDeck.css', stripCssComments);

      expect(pageCss).toContain('.flight-deck-page__intro::after {');
      expect(pageCss).toContain('font-size: clamp(2.3rem, 4vw, 3.9rem);');
    });

    test('styles_the_studio_grid_and_cards', () => {
      const studioCss = expectFileContent('components/FormLifecycleStudio.css', stripCssComments);

      expect(studioCss).toContain('.flight-studio__grid {');
      expect(studioCss).toContain('grid-template-columns: minmax(0, 0.94fr) minmax(320px, 1.06fr);');
      expect(studioCss).toContain('border-radius: 28px;');
      expect(studioCss).toContain('.flight-card--form {');
    });

    test('styles_the_mapping_focus_and_status_regions', () => {
      const studioCss = expectFileContent('components/FormLifecycleStudio.css', stripCssComments);

      expect(studioCss).toContain('.mapping-panel {');
      expect(studioCss).toContain('.focus-note {');
      expect(studioCss).toContain('border-left: 4px solid var(--amber);');
      expect(studioCss).toContain('.status-grid {');
    });

    test('styles_validation_feedback_and_status_stamps', () => {
      const studioCss = expectFileContent('components/FormLifecycleStudio.css', stripCssComments);

      expect(studioCss).toContain('.error-chip {');
      expect(studioCss).toContain('.submit-receipt {');
      expect(studioCss).toContain('.status-stamp {');
      expect(studioCss).toContain('grid-template-columns: repeat(4, minmax(0, 1fr));');
      expect(studioCss).toContain('grid-template-columns: repeat(3, minmax(0, 1fr));');
    });
  });

  describe('functionality_based_cases', () => {
    test('starts_with_the_mounting_mapping_and_one_visit', async () => {
      renderApp();
      const metrics = screen.getByLabelText(/flight deck metrics/i);
      const visitsCard = getStatusStamp(metrics, 'Visits');
      const mapping = screen.getByLabelText(/active lifecycle mapping/i);

      expect(await within(mapping).findByText(/componentdidmount/i)).toBeInTheDocument();
      expect(within(visitsCard).getByText('1', { selector: 'strong' })).toBeInTheDocument();
    });

    test('controlled_fields_update_the_state_mirror_and_live_preview', async () => {
      renderApp();
      const mirror = screen.getByLabelText(/state mirror lens/i);
      const preview = screen.getByLabelText(/live lifecycle preview/i);

      fireEvent.change(screen.getByLabelText(/controlled learner name/i), {
        target: { value: 'Mira Chen' },
      });
      fireEvent.change(screen.getByLabelText(/controlled topic focus/i), {
        target: { value: 'Submit handling' },
      });

      expect(within(mirror).getByText(/mira chen/i)).toBeInTheDocument();
      expect(within(mirror).getByText(/submit handling/i)).toBeInTheDocument();
      expect(within(preview).getByRole('heading', { name: /mira chen/i })).toBeInTheDocument();
      expect(within(preview).getByText(/submit handling/i)).toBeInTheDocument();
    });

    test('uncontrolled_inputs_stay_outside_the_snapshot_until_capture', async () => {
      renderApp();
      const snapshot = screen.getByLabelText(/captured dom snapshot/i);

      await userEvent.clear(screen.getByLabelText(/uncontrolled flight note/i));
      await userEvent.type(screen.getByLabelText(/uncontrolled flight note/i), 'A new draft stays in the DOM first.');

      expect(within(snapshot).getByText(/no draft captured yet/i)).toBeInTheDocument();
    });

    test('capture_dom_draft_updates_snapshot_and_update_count', async () => {
      renderApp();
      const snapshot = screen.getByLabelText(/captured dom snapshot/i);
      const metrics = screen.getByLabelText(/flight deck metrics/i);
      const updatesCard = getStatusStamp(metrics, 'Updates');

      await userEvent.clear(screen.getByLabelText(/uncontrolled flight note/i));
      await userEvent.type(screen.getByLabelText(/uncontrolled flight note/i), 'Captured notes make the lifecycle preview sync.');
      await userEvent.click(screen.getByRole('button', { name: /capture dom draft/i }));

      expect(within(snapshot).getByText(/captured notes make the lifecycle preview sync/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(Number(within(updatesCard).getByText(/\d+/, { selector: 'strong' }).textContent)).toBeGreaterThan(0);
      });
    });

    test('invalid_submit_shows_validation_errors_and_blocks_receipt', async () => {
      renderApp();
      const errorBoard = screen.getByLabelText(/validation error board/i);
      const metrics = screen.getByLabelText(/flight deck metrics/i);
      const submissionsCard = getStatusStamp(metrics, 'Submissions');

      await userEvent.clear(screen.getByLabelText(/controlled learner name/i));
      await userEvent.type(screen.getByLabelText(/controlled learner name/i), 'Li');
      await userEvent.clear(screen.getByLabelText(/uncontrolled flight note/i));
      await userEvent.type(screen.getByLabelText(/uncontrolled flight note/i), 'Too short');
      await userEvent.click(screen.getByRole('button', { name: /submit flight form/i }));

      expect(within(errorBoard).getByText(/learner name must have at least 3 characters/i)).toBeInTheDocument();
      expect(within(errorBoard).getByText(/flight note must have at least 12 characters/i)).toBeInTheDocument();
      expect(screen.queryByLabelText(/submit receipt/i)).not.toBeInTheDocument();
      expect(within(submissionsCard).getByText('0', { selector: 'strong' })).toBeInTheDocument();
    });

    test('valid_submit_creates_receipt_and_preview_toggle_tracks_cleanup_and_remount', async () => {
      renderApp();
      const metrics = screen.getByLabelText(/flight deck metrics/i);
      const cleanupsCard = getStatusStamp(metrics, 'Cleanups');
      const visitsCard = getStatusStamp(metrics, 'Visits');
      const submissionsCard = getStatusStamp(metrics, 'Submissions');

      await userEvent.clear(screen.getByLabelText(/controlled learner name/i));
      await userEvent.type(screen.getByLabelText(/controlled learner name/i), 'Mira Chen');
      await userEvent.selectOptions(screen.getByLabelText(/controlled topic focus/i), 'Uncontrolled refs');
      await userEvent.clear(screen.getByLabelText(/uncontrolled flight note/i));
      await userEvent.type(screen.getByLabelText(/uncontrolled flight note/i), 'This student can now explain ref-based form capture.');
      await userEvent.click(screen.getByRole('button', { name: /submit flight form/i }));

      expect(screen.getByLabelText(/submit receipt/i)).toHaveTextContent(/saved mira chen for uncontrolled refs/i);
      expect(within(submissionsCard).getByText('1', { selector: 'strong' })).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: /hide preview/i }));
      expect(screen.queryByLabelText(/live lifecycle preview/i)).not.toBeInTheDocument();
      expect(screen.getByLabelText(/archived lifecycle preview/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(within(cleanupsCard).getByText('1', { selector: 'strong' })).toBeInTheDocument();
      });

      await userEvent.click(screen.getByRole('button', { name: /show preview/i }));
      expect(await screen.findByLabelText(/live lifecycle preview/i)).toBeInTheDocument();
      await waitFor(() => {
        expect(within(visitsCard).getByText('2', { selector: 'strong' })).toBeInTheDocument();
      });
    });
  });
});