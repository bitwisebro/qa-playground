import { useEffect, useRef, useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Main iframe',
    rule: 'Same origin document rendered with srcdoc',
    expected: 'frameLocator("[data-testid=iframe-main]") finds frame-input',
  },
  {
    subject: 'Nested iframe',
    rule: 'An iframe inside the outer frame, two frame hops from the page',
    expected: 'iframe-main → iframe-nested → nested-button',
  },
  {
    subject: 'Shadow DOM',
    rule: 'An open shadow root contains an input and a button',
    expected: 'Playwright pierces open shadow roots; Selenium needs a script',
  },
  {
    subject: 'Slotted content',
    rule: 'Light DOM children render through a slot in the shadow root',
    expected: 'slotted-content is visible inside slot-demo',
  },
  {
    subject: 'Frame reload',
    rule: 'Reloading replaces the document and clears its input',
    expected: 'frame-input is empty after frame-reload',
  },
]

const INNER_FRAME = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Practice frame</title></head>
  <body style="font:14px/1.5 system-ui, sans-serif; margin:0; padding:12px; background:#ffffff; color:#1b1d1f">
    <h2 style="font-size:1rem; margin:0 0 8px">Inside the frame</h2>
    <label for="frame-input" style="display:block; font-weight:600; font-size:13px">Frame input</label>
    <input id="frame-input" data-testid="frame-input" style="margin:4px 0 8px; padding:4px 6px; width:90%" />
    <button data-testid="frame-button" onclick="document.getElementById('frame-status').textContent = 'Frame button clicked'">Click in frame</button>
    <p id="frame-status" data-testid="frame-status" style="font-size:13px">Waiting</p>
  </body>
</html>`

const NESTED_INNER = `<p style="margin:0 0 6px">Nested document</p>
<button data-testid="nested-button" onclick="document.getElementById('nested-status').textContent = 'Nested click received'">Click nested</button>
<p id="nested-status" data-testid="nested-status">Waiting</p>`

const OUTER_FRAME = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Outer frame</title></head>
  <body style="font:14px/1.5 system-ui, sans-serif; margin:0; padding:12px; background:#ffffff; color:#1b1d1f">
    <h2 style="font-size:1rem; margin:0 0 8px">Outer frame</h2>
    <p style="margin:0 0 8px">The button lives one more frame down.</p>
    <script>
      (function () {
        var frame = document.createElement('iframe')
        frame.title = 'Nested practice frame'
        frame.dataset.testid = 'iframe-nested'
        frame.style.cssText = 'display:block; width:100%; height:130px; border:1px solid #c2bdb3; border-radius:4px'
        frame.srcdoc = ${JSON.stringify(NESTED_INNER)}
        document.body.appendChild(frame)
      })()
    </script>
  </body>
</html>`

function ShadowInput() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (host === null) return
    const root = host.attachShadow({ mode: 'open' })
    root.innerHTML = `
      <style>
        :host { display:block; }
        label { display:block; font-size:13px; font-weight:600; margin-bottom:4px; }
        .row { display:flex; gap:6px; flex-wrap:wrap; }
        input { padding:4px 6px; border:1px solid #c2bdb3; border-radius:4px; flex:1 1 10rem; }
        button { padding:4px 10px; border:1px solid #c2bdb3; border-radius:4px; background:#ffffff; }
        p { margin:8px 0 0; font-size:13px; }
      </style>
      <label for="shadow-input">Shadow input</label>
      <div class="row">
        <input id="shadow-input" data-testid="shadow-input" />
        <button data-testid="shadow-button">Apply in shadow</button>
      </div>
      <p data-testid="shadow-status">Waiting</p>
    `
    const button = root.querySelector('[data-testid="shadow-button"]')
    const input = root.querySelector<HTMLInputElement>('[data-testid="shadow-input"]')
    const status = root.querySelector('[data-testid="shadow-status"]')
    button?.addEventListener('click', () => {
      if (status !== null) {
        status.textContent = `Shadow received: ${input?.value ?? ''}`
      }
    })
  }, [])

  return <div ref={hostRef} data-testid="shadow-host" />
}

function SlotDemo() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (host === null) return
    const root = host.attachShadow({ mode: 'open' })
    root.innerHTML = `
      <style>
        :host { display:block; border:1px dashed #c2bdb3; border-radius:4px; padding:8px; }
        p { margin:0 0 6px; font-size:13px; color:#575b5e; }
      </style>
      <p>Shadow content before the slot.</p>
      <slot></slot>
      <p>Shadow content after the slot.</p>
    `
  }, [])

  return (
    <div ref={hostRef} data-testid="slot-demo">
      <span className="badge badge-planned" data-testid="slotted-content">
        Slotted content from the light DOM
      </span>
    </div>
  )
}

export function FramesLab() {
  const [frameKey, setFrameKey] = useState(0)

  return (
    <ModulePage
      slug="frames"
      title="Frames and Shadow DOM"
      summary="A same-origin iframe, a nested iframe, an open shadow root and slotted content. These are the four contexts where a page-level selector stops working, so each one is isolated and labelled."
      contract={CONTRACT}
    >
      <div className="demo-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Main iframe</h2>
            <span className="tag">srcdoc</span>
          </div>
          <p className="small muted">
            The page cannot see inside without a frame locator. Type, then use the frame
            button.
          </p>
          <iframe
            title="Practice frame"
            srcDoc={INNER_FRAME}
            className="frame"
            data-testid="iframe-main"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Nested iframe</h2>
            <span className="tag">two hops</span>
          </div>
          <p className="small muted">
            The nested frame is created by script inside the outer document, so it is two
            frame locators deep.
          </p>
          <iframe
            title="Outer practice frame"
            srcDoc={OUTER_FRAME}
            className="frame tall"
            data-testid="iframe-outer"
          />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Shadow DOM</h2>
            <span className="tag">open root</span>
          </div>
          <p className="small muted">
            The input and status live inside an open shadow root. Playwright pierces it;
            Selenium needs executeScript.
          </p>
          <ShadowInput />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Slotted content</h2>
            <span className="tag">light DOM</span>
          </div>
          <p className="small muted">
            The badge is authored in the light DOM and rendered by a slot inside the
            shadow root, so its computed position moves without a DOM move.
          </p>
          <SlotDemo />
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Frame reload</h2>
          </div>
          <p className="small muted">
            Reloading replaces the document. Any state the frame held is gone, which is the
            point of the assertion.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFrameKey((current) => current + 1)}
              data-testid="frame-reload"
            >
              Reload main frame
            </button>
          </div>
          <iframe
            key={frameKey}
            title="Reloadable practice frame"
            srcDoc={INNER_FRAME}
            className="frame"
            data-testid="iframe-reload"
          />
        </div>
      </div>
    </ModulePage>
  )
}
