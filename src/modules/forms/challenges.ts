export type Skill = 'locator' | 'assert' | 'wait' | 'data' | 'a11y' | 'flaky'

export type Difficulty = 'starter' | 'core' | 'stretch'

export interface Challenge {
  id: string
  title: string
  skill: Skill
  difficulty: Difficulty
  hint: string
}

export const FORMS_CHALLENGES: Challenge[] = [
  {
    id: 'fill-and-submit',
    title: 'Fill and submit the form using data-testid selectors only',
    skill: 'locator',
    difficulty: 'starter',
    hint: 'Every control has a data-testid. Wrap them in a page object so the spec reads as intent, not as selectors.',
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
    hint: 'Assert the error count first, then the messages. Asserting only the first error hides regressions in the rest.',
  },
  {
    id: 'select-by-label',
    title: 'Choose the Report a bug subject by its visible label',
    skill: 'locator',
    difficulty: 'core',
    hint: 'Select option by label rather than index or value. Index-based selection breaks the moment options reorder.',
  },
  {
    id: 'counter',
    title: 'Assert the character counter after typing exactly 42 characters',
    skill: 'assert',
    difficulty: 'core',
    hint: 'Build the string programmatically and assert both the text and that the over-limit flag is not set.',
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
    title: 'Submit, reload the page, and assert the submission is still listed',
    skill: 'data',
    difficulty: 'core',
    hint: 'The list reads from localStorage on mount. Reload with page.reload() and wait for the list, not for a fixed timeout.',
  },
  {
    id: 'aria-invalid',
    title: 'Assert every invalid control reports aria-invalid and a described error',
    skill: 'a11y',
    difficulty: 'stretch',
    hint: 'Read aria-describedby, resolve the id it points at, and assert the text there matches the visible error.',
  },
  {
    id: 'native-validation-off',
    title: 'Prove the errors are the site messages, not browser tooltips',
    skill: 'flaky',
    difficulty: 'stretch',
    hint: 'The form uses noValidate. If a browser tooltip appears, the attribute is gone and the contract has changed.',
  },
  {
    id: 'cap-at-five',
    title: 'Submit six times and assert only five submissions are kept, newest first',
    skill: 'assert',
    difficulty: 'stretch',
    hint: 'Loop with generated data, then assert the count and the first item. A fixed sleep per iteration will make this flaky.',
  },
]
