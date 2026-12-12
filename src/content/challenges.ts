export type Skill =
  | 'locator'
  | 'assert'
  | 'wait'
  | 'data'
  | 'state'
  | 'a11y'
  | 'network'
  | 'api'
  | 'viewport'
  | 'flaky'

export type Difficulty = 'starter' | 'core' | 'stretch'

export interface Challenge {
  id: string
  title: string
  skill: Skill
  difficulty: Difficulty
  hint: string
}

/**
 * One list per module, keyed by module slug. The challenge hub and every module
 * page read from here, so a task is defined exactly once.
 */
export const CHALLENGES: Record<string, Challenge[]> = {
  forms: [
    {
      id: 'fill-and-submit',
      title: 'Fill and submit the form using data-testid selectors only',
      skill: 'locator',
      difficulty: 'starter',
      hint: 'Every control has a test id. Wrap them in a page object so the spec reads as intent, not as selectors.',
    },
    {
      id: 'success-values',
      title: 'Assert the success panel echoes the exact values you submitted',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Compare against the values you typed, not against a hardcoded string, so the test survives a data change.',
    },
    {
      id: 'empty-submit',
      title: 'Submit an empty form and assert all four errors at once',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Assert the error count first, then each message. Asserting only the first hides regressions in the rest.',
    },
    {
      id: 'select-by-label',
      title: 'Choose the Report a bug subject by its visible label',
      skill: 'locator',
      difficulty: 'core',
      hint: 'Select by label, not by index or value. Index-based selection breaks the moment options reorder.',
    },
    {
      id: 'counter',
      title: 'Assert the character counter after typing exactly 42 characters',
      skill: 'assert',
      difficulty: 'core',
      hint: 'Build the string programmatically and assert both the text and the over-limit flag.',
    },
    {
      id: 'cleared-after-submit',
      title: 'Assert the form is cleared after a successful submit',
      skill: 'wait',
      difficulty: 'core',
      hint: 'The fields clear in the same render as the success panel. Assert the panel first, then the field values.',
    },
    {
      id: 'persisted-across-reload',
      title: 'Submit, reload, and assert the submission is still listed',
      skill: 'data',
      difficulty: 'core',
      hint: 'The list reads from storage on mount. Reload and wait for the list, not for a fixed timeout.',
    },
    {
      id: 'aria-invalid',
      title: 'Assert every invalid control reports aria-invalid and a described error',
      skill: 'a11y',
      difficulty: 'stretch',
      hint: 'Read aria-describedby, resolve the id it points at, and assert that text matches the visible error.',
    },
    {
      id: 'native-validation-off',
      title: 'Prove the errors are the site messages, not browser tooltips',
      skill: 'flaky',
      difficulty: 'stretch',
      hint: 'The form uses noValidate. A browser tooltip means the attribute is gone and the contract changed.',
    },
    {
      id: 'cap-at-five',
      title: 'Submit six times and assert only five are kept, newest first',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'Loop with generated data, then assert the count and the first item. A fixed sleep per iteration will flake.',
    },
  ],

  auth: [
    {
      id: 'sign-in-demo',
      title: 'Sign in with the demo account and assert the account panel',
      skill: 'locator',
      difficulty: 'starter',
      hint: 'Credentials are printed on the page. Sign in, then assert the welcome heading and the role badge.',
    },
    {
      id: 'required-fields',
      title: 'Submit an empty sign-in form and assert both field errors',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Errors are rendered by the app with fixed strings. Assert them as a pair, not one at a time.',
    },
    {
      id: 'wrong-password',
      title: 'Assert the generic message for a wrong password',
      skill: 'assert',
      difficulty: 'core',
      hint: 'The site deliberately does not reveal whether the email exists. Assert the same message for both cases.',
    },
    {
      id: 'lockout',
      title: 'Reach the lockout after three failed attempts and assert the form refuses',
      skill: 'state',
      difficulty: 'core',
      hint: 'The attempt counter is per email and persists. Assert the lock notice and that submitting again keeps it.',
    },
    {
      id: 'protected-route',
      title: 'Open the account route while signed out and assert the redirect notice',
      skill: 'state',
      difficulty: 'core',
      hint: 'Navigate directly to the account path, no clicks. The guard runs on mount, so wait for the notice.',
    },
    {
      id: 'register-then-reload',
      title: 'Register a new user, reload, and assert the session survived',
      skill: 'data',
      difficulty: 'core',
      hint: 'Registration stores the user and the session. Reload, then assert the account panel without signing in again.',
    },
    {
      id: 'role-difference',
      title: 'Compare the admin and member role badges',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'Sign in with each demo account and compare the badge text. Do not assume the badge is the only difference.',
    },
    {
      id: 'duplicate-email',
      title: 'Register with an existing email and assert the duplicate error',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'Email comparison is case insensitive. Use the demo email in upper case to prove it.',
    },
  ],

  tables: [
    {
      id: 'sort-price',
      title: 'Sort by price and assert the first and last visible row',
      skill: 'locator',
      difficulty: 'starter',
      hint: 'Click the header, then assert the first row only. Asserting every row makes the test brittle for no gain.',
    },
    {
      id: 'search',
      title: 'Search for a category and assert the result count',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Search matches name, sku and category. Assert the summary count, then one row.',
    },
    {
      id: 'pagination',
      title: 'Move to page two and assert the summary range',
      skill: 'assert',
      difficulty: 'core',
      hint: 'The summary reads "Showing 11 to 20 of 57". Assert the range text, not the page number.',
    },
    {
      id: 'filter-and-sort',
      title: 'Combine a category filter with a sort and assert stability',
      skill: 'state',
      difficulty: 'core',
      hint: 'Apply the filter first, then sort. Assert the filtered count is unchanged by sorting.',
    },
    {
      id: 'bulk-archive',
      title: 'Select two rows, archive them, and assert the total drops',
      skill: 'state',
      difficulty: 'core',
      hint: 'The action is disabled with nothing selected. Assert the disabled state before selecting.',
    },
    {
      id: 'inline-edit',
      title: 'Edit stock inline, reload, and assert the value persisted',
      skill: 'data',
      difficulty: 'stretch',
      hint: 'Save writes an override keyed by sku. Reload and assert the cell, not the input.',
    },
    {
      id: 'aria-sort',
      title: 'Assert aria-sort follows the header you clicked',
      skill: 'a11y',
      difficulty: 'stretch',
      hint: 'Only the active header carries aria-sort. Assert the previous header lost it.',
    },
    {
      id: 'empty-state',
      title: 'Search for nonsense and assert the empty state replaces the table',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'The table body unmounts. Assert the empty state is visible and the row count is zero.',
    },
  ],

  locators: [
    {
      id: 'scoped-delete',
      title: 'Click the Delete button in the second card, not the first',
      skill: 'locator',
      difficulty: 'starter',
      hint: 'Three buttons share the same text. Scope to the card container, then find the button inside it.',
    },
    {
      id: 'nested-target',
      title: 'Reach the nested badge inside the third card',
      skill: 'locator',
      difficulty: 'core',
      hint: 'Chain from the card, not from the page. Descendant selectors read top to bottom.',
    },
    {
      id: 'hidden-duplicate',
      title: 'Prove one of the duplicate labels is hidden and pick the visible one',
      skill: 'locator',
      difficulty: 'core',
      hint: 'The hidden copy is visually hidden but still in the DOM. Filter by visibility.',
    },
    {
      id: 'whitespace-label',
      title: 'Match a label that contains extra whitespace',
      skill: 'locator',
      difficulty: 'core',
      hint: 'Partial text matching trims normalised whitespace. Exact matching does not.',
    },
    {
      id: 'dynamic-id',
      title: 'Target the element whose id changes on every render',
      skill: 'locator',
      difficulty: 'stretch',
      hint: 'Never key off the generated id. Use a stable attribute or structural position.',
    },
    {
      id: 'reveal-mode',
      title: 'Turn on the selector reveal and compare your locator with the intended one',
      skill: 'locator',
      difficulty: 'stretch',
      hint: 'The reveal shows the selector the site author would use. It is a hint, not the only correct answer.',
    },
    {
      id: 'row-by-content',
      title: 'Select the row that contains a specific value, without nth-child',
      skill: 'locator',
      difficulty: 'stretch',
      hint: 'Filter rows by their text content, then act inside the matched row.',
    },
  ],

  async: [
    {
      id: 'delayed-panel',
      title: 'Wait for the delayed panel and assert it appears once',
      skill: 'wait',
      difficulty: 'starter',
      hint: 'The delay is declared on the page. Wait for the element, never for the clock.',
    },
    {
      id: 'skeleton',
      title: 'Assert the skeleton is visible before the content arrives',
      skill: 'wait',
      difficulty: 'core',
      hint: 'Assert the loading state first, then the loaded state. A test that only checks the end cannot prove the wait.',
    },
    {
      id: 'polling-counter',
      title: 'Start the counter, wait for two ticks, then stop it',
      skill: 'wait',
      difficulty: 'core',
      hint: 'Assert a change rather than an exact number, then assert the value stops changing after Stop.',
    },
    {
      id: 'toast-dismiss',
      title: 'Trigger the toast and assert it removes itself after four seconds',
      skill: 'wait',
      difficulty: 'core',
      hint: 'Use an assertion with a longer timeout instead of sleeping for the exact duration.',
    },
    {
      id: 'debounced-search',
      title: 'Type into the debounced search and assert only the final result appears',
      skill: 'wait',
      difficulty: 'stretch',
      hint: 'Type quickly, then assert the result for the full string. A long fixed sleep hides a real race.',
    },
    {
      id: 'double-submit',
      title: 'Click Place order twice and assert only one order is created',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'The button disables for a declared window. Assert the disabled state, then the order count.',
    },
    {
      id: 'no-hard-sleeps',
      title: 'Rewrite a wait using web-first assertions and remove every sleep',
      skill: 'flaky',
      difficulty: 'stretch',
      hint: 'Replace sleeps with an expectation on the element that proves the operation finished.',
    },
  ],

  elements: [
    {
      id: 'button-states',
      title: 'Assert the button states in order: enabled, busy, disabled',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'The busy state is a declared duration. Assert enabled, then disabled, then enabled again.',
    },
    {
      id: 'tooltip',
      title: 'Reveal the tooltip by keyboard focus',
      skill: 'a11y',
      difficulty: 'core',
      hint: 'Hover is not the only path. A focusable trigger must show the same tooltip for keyboard users.',
    },
    {
      id: 'tabs',
      title: 'Switch tabs and assert the selected panel and aria-selected',
      skill: 'locator',
      difficulty: 'core',
      hint: 'Assert the tab state and the visible panel together. One without the other can pass while broken.',
    },
    {
      id: 'modal',
      title: 'Open the modal, close it with Escape, and assert focus returns',
      skill: 'assert',
      difficulty: 'core',
      hint: 'Focus starts inside the dialog and must return to the trigger. Assert both ends.',
    },
    {
      id: 'dialogs',
      title: 'Handle the native confirm dialog and assert both answers',
      skill: 'flaky',
      difficulty: 'stretch',
      hint: 'Playwright needs a dialog handler before the click. Accept once, dismiss once, and assert both outcomes.',
    },
    {
      id: 'progress',
      title: 'Assert the progress bar reaches 100 and its label updates',
      skill: 'wait',
      difficulty: 'stretch',
      hint: 'Wait for the aria-valuenow attribute, not for a pixel width or a colour change.',
    },
    {
      id: 'context-menu',
      title: 'Open the context menu with a right click and close it with Escape',
      skill: 'locator',
      difficulty: 'stretch',
      hint: 'Right click is a distinct action. Assert the menu, then assert it is gone after Escape.',
    },
  ],

  frames: [
    {
      id: 'frame-input',
      title: 'Type into the input inside the far iframe',
      skill: 'locator',
      difficulty: 'starter',
      hint: 'Scope into the frame first, then locate inside it. The page-level selector cannot see frame content.',
    },
    {
      id: 'nested-frame',
      title: 'Reach the button inside the iframe within the iframe',
      skill: 'locator',
      difficulty: 'core',
      hint: 'Two frame hops. Nest the frame locators in the same order as the document tree.',
    },
    {
      id: 'shadow-input',
      title: 'Type into the input inside the shadow root',
      skill: 'locator',
      difficulty: 'core',
      hint: 'Playwright pierces open shadow roots automatically. Selenium does not, so note the difference.',
    },
    {
      id: 'shadow-event',
      title: 'Trigger the shadow component button and assert the host updates',
      skill: 'assert',
      difficulty: 'core',
      hint: 'The host reflects the count. Assert the host text, not the shadow internals.',
    },
    {
      id: 'slotted',
      title: 'Assert the slotted content renders inside the component',
      skill: 'a11y',
      difficulty: 'stretch',
      hint: 'Slotted nodes stay in the light DOM. Their computed position is what moves.',
    },
    {
      id: 'frame-reload',
      title: 'Assert frame state resets when the iframe is reloaded',
      skill: 'wait',
      difficulty: 'stretch',
      hint: 'Reloading replaces the document. Assert the field is empty afterwards, and re-scope before touching it.',
    },
  ],

  crud: [
    {
      id: 'create-note',
      title: 'Create a note and assert it appears first with a new id',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Newest first. Assert position and content, not a timestamp.',
    },
    {
      id: 'required-title',
      title: 'Assert the create form rejects an empty title',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'The error string is fixed. Assert it and assert that no note was added.',
    },
    {
      id: 'toggle-done',
      title: 'Mark a note done and assert the filter counts change',
      skill: 'state',
      difficulty: 'core',
      hint: 'Counts are derived per filter. Assert two filters after one change.',
    },
    {
      id: 'inline-edit',
      title: 'Edit a note title inline and assert it persists after reload',
      skill: 'data',
      difficulty: 'core',
      hint: 'Save writes to storage. Reload and assert the list item text.',
    },
    {
      id: 'delete-undo',
      title: 'Delete a note, then undo, and assert it returns in place',
      skill: 'state',
      difficulty: 'stretch',
      hint: 'Undo restores the exact previous list. Assert the position as well as the content.',
    },
    {
      id: 'empty-state',
      title: 'Delete everything and assert the empty state per filter',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'The empty message differs between All and Done. Assert the one for the active filter.',
    },
    {
      id: 'undo-expiry',
      title: 'Assert the undo offer disappears after the next action',
      skill: 'flaky',
      difficulty: 'stretch',
      hint: 'Undo is single step, not a history stack. Performing another action drops the offer.',
    },
  ],

  'drag-drop': [
    {
      id: 'drag-between-zones',
      title: 'Drag a card from To do to Done and assert both counts',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'HTML5 drag and drop needs real drag events. Assert the counts on both sides.',
    },
    {
      id: 'keyboard-alternative',
      title: 'Move a card with the keyboard-accessible buttons instead',
      skill: 'a11y',
      difficulty: 'core',
      hint: 'Every drag interaction has a button alternative. Prefer it when you are asserting behaviour, not the gesture.',
    },
    {
      id: 'reorder',
      title: 'Reorder the list and assert the new order',
      skill: 'assert',
      difficulty: 'core',
      hint: 'Assert the full order, not just the moved item. Reordering bugs usually hide in the rest.',
    },
    {
      id: 'canvas-click',
      title: 'Click a canvas coordinate and assert the reported position',
      skill: 'locator',
      difficulty: 'stretch',
      hint: 'Click with an explicit position and read the coordinates the page reports back.',
    },
    {
      id: 'drop-persistence',
      title: 'Move an item, reload, and assert the layout survived',
      skill: 'data',
      difficulty: 'stretch',
      hint: 'Zone membership is stored. Assert after reload, not just after the drag.',
    },
    {
      id: 'outside-drop',
      title: 'Drop outside a zone and assert nothing moved',
      skill: 'flaky',
      difficulty: 'stretch',
      hint: 'A drop target must ignore drops it did not originate. Assert the unchanged state.',
    },
  ],

  files: [
    {
      id: 'upload-image',
      title: 'Upload a valid image and assert the filename and preview',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Set the input files directly. Wait for the filename element, then assert the preview exists.',
    },
    {
      id: 'reject-type',
      title: 'Upload a text file and assert the type error',
      skill: 'assert',
      difficulty: 'core',
      hint: 'The file is rejected before any preview. Assert the error and that no preview appeared.',
    },
    {
      id: 'reject-size',
      title: 'Upload an oversized image and assert the size error',
      skill: 'assert',
      difficulty: 'core',
      hint: 'Build a buffer of the right size in the test. Do not commit a large fixture.',
    },
    {
      id: 'remove-file',
      title: 'Remove the uploaded file and assert the input is cleared',
      skill: 'state',
      difficulty: 'core',
      hint: 'Removing clears both the preview and the input value. Assert both.',
    },
    {
      id: 'csv-download',
      title: 'Download the CSV export and assert the first line',
      skill: 'data',
      difficulty: 'stretch',
      hint: 'Wait for the download event and read the file from disk. Assert the header row, not the whole file.',
    },
    {
      id: 'clipboard',
      title: 'Copy the sample payload and assert the clipboard content',
      skill: 'data',
      difficulty: 'stretch',
      hint: 'The clipboard needs the right browser permission. Read it back and compare.',
    },
  ],

  api: [
    {
      id: 'get-users',
      title: 'Request the users endpoint and assert the shape',
      skill: 'api',
      difficulty: 'starter',
      hint: 'Assert the status, then the array length and the keys of the first item.',
    },
    {
      id: 'explorer',
      title: 'Load an endpoint in the explorer and assert status and latency',
      skill: 'api',
      difficulty: 'core',
      hint: 'The explorer reports a simulated latency. Assert the status code and that latency is a number.',
    },
    {
      id: 'simulate-404',
      title: 'Simulate a 404 and assert the explorer shows the error body',
      skill: 'network',
      difficulty: 'core',
      hint: 'The simulation is client side and clearly labelled. Assert the body, not just the status.',
    },
    {
      id: 'request-context',
      title: 'Hit the JSON endpoint with an HTTP client instead of a browser',
      skill: 'api',
      difficulty: 'core',
      hint: 'No browser needed for a static JSON file. Assert content type and schema.',
    },
    {
      id: 'postman',
      title: 'Import the bundled Postman collection and run it',
      skill: 'api',
      difficulty: 'stretch',
      hint: 'The collection lives under /api. Its tests assert the same contracts the page documents.',
    },
    {
      id: 'mock-server',
      title: 'Start the local mock server and create a record with POST',
      skill: 'api',
      difficulty: 'stretch',
      hint: 'A static host cannot accept writes. The mock server is the only writable target, and it is local.',
    },
    {
      id: 'schema-drift',
      title: 'Assert the documented schema matches the payload keys',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'Compare key sets, not values. That is the test that catches a silently removed field.',
    },
  ],

  a11y: [
    {
      id: 'axe-clean',
      title: 'Run axe on a clean page and assert zero violations',
      skill: 'a11y',
      difficulty: 'starter',
      hint: 'Use the WCAG 2.2 AA tag set. A single violation fails the assertion, which is the point.',
    },
    {
      id: 'labelled-defects',
      title: 'Assert each labelled defect is reported by its expected rule',
      skill: 'a11y',
      difficulty: 'core',
      hint: 'Each defect block names the rule it violates. Assert that rule id is present in the axe results.',
    },
    {
      id: 'keyboard-widget',
      title: 'Operate the keyboard widget without a mouse',
      skill: 'a11y',
      difficulty: 'core',
      hint: 'Arrow keys change selection, Home and End jump. Assert the selected item after each key.',
    },
    {
      id: 'focus-order',
      title: 'Assert tab order follows the visual order',
      skill: 'a11y',
      difficulty: 'core',
      hint: 'Tab through and record the sequence. Compare ids, not labels.',
    },
    {
      id: 'suspicious-alt',
      title: 'Prove the icon-only button exposes no accessible name',
      skill: 'a11y',
      difficulty: 'stretch',
      hint: 'The glyph is aria-hidden, so the button has no name. Assert the computed name is empty, then read the axe result.',
    },
    {
      id: 'catalogue-rules',
      title: 'Assert the catalogued four rules are the only violations',
      skill: 'a11y',
      difficulty: 'stretch',
      hint: 'Collect the rule ids from the axe results and compare them with the catalogue. A fifth rule is a new defect.',
    },
  ],

  responsive: [
    {
      id: 'breakpoint-nav',
      title: 'Assert the desktop nav and the mobile select swap at the breakpoint',
      skill: 'viewport',
      difficulty: 'starter',
      hint: 'Resize the viewport and assert which control is visible. Both exist in the DOM.',
    },
    {
      id: 'off-canvas',
      title: 'Open and close the off-canvas panel on a narrow viewport',
      skill: 'viewport',
      difficulty: 'core',
      hint: 'The panel is inert while closed. Assert the open state and the closed state.',
    },
    {
      id: 'overflow-container',
      title: 'Scroll the overflow container and assert the last cell is reachable',
      skill: 'assert',
      difficulty: 'core',
      hint: 'Scroll the container, not the page. Then assert the cell is in the viewport.',
    },
    {
      id: 'viewport-only',
      title: 'Assert the narrow-only element disappears on desktop',
      skill: 'viewport',
      difficulty: 'core',
      hint: 'Display none removes it from the accessibility tree. Assert visibility, not presence in the DOM.',
    },
    {
      id: 'no-horizontal-scroll',
      title: 'Assert the page itself never scrolls horizontally',
      skill: 'viewport',
      difficulty: 'stretch',
      hint: 'Compare scrollWidth with clientWidth on the document element at three widths.',
    },
  ],

  network: [
    {
      id: 'slow-response',
      title: 'Load slowly and assert the loading state then the data',
      skill: 'wait',
      difficulty: 'starter',
      hint: 'The delay is declared. Assert loading first, then the resolved list.',
    },
    {
      id: 'server-error',
      title: 'Trigger the 500 response and assert the retry is offered',
      skill: 'network',
      difficulty: 'core',
      hint: 'Assert the error message and the retry button together.',
    },
    {
      id: 'route-abort',
      title: 'Abort the request with route interception and assert the offline message',
      skill: 'network',
      difficulty: 'core',
      hint: 'Stub the request in the test rather than using the page toggle. Same UI, fewer moving parts.',
    },
    {
      id: 'route-fulfil',
      title: 'Fulfil the request with a custom body and assert it renders',
      skill: 'network',
      difficulty: 'core',
      hint: 'Return a two item list and assert the count. This proves the UI reads the response, not a cache.',
    },
    {
      id: 'timeout',
      title: 'Assert the timeout path reports a timeout, not a generic error',
      skill: 'wait',
      difficulty: 'stretch',
      hint: 'The request aborts itself after a declared duration. Assert the specific message.',
    },
    {
      id: 'retry-succeeds',
      title: 'Fail once, retry, and assert the second attempt succeeds',
      skill: 'state',
      difficulty: 'stretch',
      hint: 'Count the attempts and make the stub fail only the first time.',
    },
  ],

  'bug-zone': [
    {
      id: 'write-failing-test',
      title: 'Write a test that fails for the right reason and annotate it',
      skill: 'assert',
      difficulty: 'starter',
      hint: 'Use test.fail so the suite stays green while the defect is known and tracked.',
    },
    {
      id: 'fixme',
      title: 'Mark an unfixed defect as fixme and explain why in the title',
      skill: 'flaky',
      difficulty: 'core',
      hint: 'A fixme is a bookmark, not a fix. The title should name the defect id.',
    },
    {
      id: 'triage',
      title: 'Decide for each defect whether it is the app or the test',
      skill: 'assert',
      difficulty: 'core',
      hint: 'Compare with the catalogue. A clean module failing is a test bug; a catalogued defect failing is expected.',
    },
    {
      id: 'severity',
      title: 'Rank the defects by user impact and justify the order',
      skill: 'assert',
      difficulty: 'stretch',
      hint: 'Impact is not the same as how annoying it is to automate.',
    },
    {
      id: 'regression-guard',
      title: 'Add an assertion that will start passing when a defect is fixed',
      skill: 'state',
      difficulty: 'stretch',
      hint: 'Keep the expectation in the test and flip the annotation when the fix lands.',
    },
    {
      id: 'catalogue-match',
      title: 'Assert the page and the catalogue agree on the defect count',
      skill: 'data',
      difficulty: 'stretch',
      hint: 'The page lists defect ids as attributes. Compare them with the documented set.',
    },
  ],
}

export function challengesFor(slug: string): Challenge[] {
  return CHALLENGES[slug] ?? []
}

export function allChallengeCount(): number {
  return Object.values(CHALLENGES).reduce((total, list) => total + list.length, 0)
}
