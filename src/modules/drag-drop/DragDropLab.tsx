import { useEffect, useRef, useState, type DragEvent } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useStoredState } from '../../core/useStoredState'

interface Board {
  todo: string[]
  done: string[]
}

const BOARD_KEY = 'dragdrop-board'
const ORDER_KEY = 'dragdrop-order'

const CARDS: Record<string, string> = {
  inspect: 'Inspect the login flow',
  totals: 'Verify order totals',
  filters: 'Check the filter reset',
  emails: 'Review confirmation emails',
  export: 'Test the CSV export',
  links: 'Audit broken links',
}

const SEED_BOARD: Board = {
  todo: ['inspect', 'totals', 'filters'],
  done: ['emails', 'export', 'links'],
}

const SEED_ORDER = ['alpha', 'bravo', 'charlie', 'delta', 'echo']

const ORDER_LABELS: Record<string, string> = {
  alpha: 'Alpha: smoke suite',
  bravo: 'Bravo: regression suite',
  charlie: 'Charlie: contract suite',
  delta: 'Delta: visual suite',
  echo: 'Echo: accessibility suite',
}

const CONTRACT: ContractRow[] = [
  {
    subject: 'Zones',
    rule: 'A card belongs to exactly one zone; dropping moves it',
    expected: 'count-todo and count-done change together',
  },
  {
    subject: 'Keyboard alternative',
    rule: 'Every card has a button that moves it without dragging',
    expected: 'move-<card>-done and move-<card>-todo',
  },
  {
    subject: 'Reorder',
    rule: 'Dragging onto an item or using Up and Down changes the stored order',
    expected: 'reorder-list keeps five items in the new order',
  },
  {
    subject: 'Canvas click',
    rule: 'A click reports coordinates relative to the canvas',
    expected: 'canvas-result reads x=<number>, y=<number>',
  },
  {
    subject: 'Persistence',
    rule: 'Zone membership and list order survive a reload',
    expected: 'qap:data:dragdrop-board and qap:data:dragdrop-order',
  },
  {
    subject: 'Outside drop',
    rule: 'A drop outside a zone changes nothing',
    expected: 'The counts are unchanged',
  },
]

function moveCard(board: Board, id: string, target: 'todo' | 'done'): Board {
  const withoutId: Board = {
    todo: board.todo.filter((entry) => entry !== id),
    done: board.done.filter((entry) => entry !== id),
  }
  return target === 'todo'
    ? { ...withoutId, todo: [...withoutId.todo, id] }
    : { ...withoutId, done: [...withoutId.done, id] }
}

function Zone({
  zone,
  ids,
  board,
  setBoard,
}: {
  zone: 'todo' | 'done'
  ids: string[]
  board: Board
  setBoard: (next: Board) => void
}) {
  const [over, setOver] = useState(false)

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setOver(false)
    const id = event.dataTransfer.getData('text/plain')
    if (id === '' || CARDS[id] === undefined) return
    setBoard(moveCard(board, id, zone))
  }

  return (
    <div
      className={`drop-zone ${over ? 'drop-zone-over' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={handleDrop}
      data-testid={`zone-${zone}`}
    >
      <div className="drop-zone-head">
        <h3>{zone === 'todo' ? 'To do' : 'Done'}</h3>
        <span className="mono small" data-testid={`count-${zone}`}>
          {ids.length}
        </span>
      </div>

      {ids.length === 0 ? (
        <p className="empty-state small" data-testid={`zone-${zone}-empty`}>
          Drop a card here.
        </p>
      ) : (
        <ul className="drop-list">
          {ids.map((id) => (
            <li
              key={id}
              className="drop-card"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', id)
                event.dataTransfer.effectAllowed = 'move'
              }}
              data-testid={`card-${id}`}
            >
              <span>{CARDS[id]}</span>
              <button
                type="button"
                className="btn btn-quiet btn-small"
                onClick={() => setBoard(moveCard(board, id, zone === 'todo' ? 'done' : 'todo'))}
                data-testid={`move-${id}-${zone === 'todo' ? 'done' : 'todo'}`}
              >
                {zone === 'todo' ? 'Move to done' : 'Move to to do'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function DragDropLab() {
  const [board, setBoard] = useStoredState<Board>(BOARD_KEY, () => SEED_BOARD)
  const [order, setOrder] = useStoredState<string[]>(ORDER_KEY, () => SEED_ORDER)
  const [dragging, setDragging] = useState<string | null>(null)
  const [canvasResult, setCanvasResult] = useState('No click yet.')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (canvas === null || context === null || context === undefined) return
    context.fillStyle = '#f2f0eb'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = '#c2bdb3'
    context.lineWidth = 1
    for (let x = 20; x < canvas.width; x += 20) {
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x, canvas.height)
      context.stroke()
    }
    for (let y = 20; y < canvas.height; y += 20) {
      context.beginPath()
      context.moveTo(0, y)
      context.lineTo(canvas.width, y)
      context.stroke()
    }
  }, [])

  function moveInOrder(id: string, delta: number) {
    const index = order.indexOf(id)
    const target = index + delta
    if (index < 0 || target < 0 || target >= order.length) return
    const copy = [...order]
    const value = copy[index]
    const swap = copy[target]
    if (value === undefined || swap === undefined) return
    copy[index] = swap
    copy[target] = value
    setOrder(copy)
  }

  function dropOnItem(targetId: string) {
    if (dragging === null || dragging === targetId) {
      setDragging(null)
      return
    }
    const from = order.indexOf(dragging)
    const to = order.indexOf(targetId)
    if (from < 0 || to < 0) {
      setDragging(null)
      return
    }
    const copy = order.filter((entry) => entry !== dragging)
    const insertAt = copy.indexOf(targetId)
    copy.splice(insertAt + 1, 0, dragging)
    setOrder(copy)
    setDragging(null)
  }

  return (
    <ModulePage
      slug="drag-drop"
      title="Drag and Drop"
      summary="HTML5 drag and drop between two zones, a reorderable list with keyboard and button alternatives, and a canvas that reports click coordinates. The button paths are first class, not an afterthought."
      contract={CONTRACT}
    >
      <section className="section" aria-labelledby="board-heading">
        <div className="section-head">
          <h2 id="board-heading">Board</h2>
          <span className="section-note">Drag a card, or use its button</span>
        </div>
        <div className="board">
          <Zone zone="todo" ids={board.todo} board={board} setBoard={setBoard} />
          <Zone zone="done" ids={board.done} board={board} setBoard={setBoard} />
        </div>
        <p className="small muted">
          A drop outside a zone is ignored. Dragging is a gesture, so every card also has a
          button that performs the same move.
        </p>
      </section>

      <section className="section" aria-labelledby="reorder-heading">
        <div className="section-head">
          <h2 id="reorder-heading">Reorder list</h2>
          <span className="section-note">Drag onto an item, or use Up and Down</span>
        </div>
        <ol className="reorder-list" data-testid="reorder-list">
          {order.map((id, index) => (
            <li
              key={id}
              className="reorder-item"
              draggable
              onDragStart={() => setDragging(id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                dropOnItem(id)
              }}
              data-testid={`reorder-item-${id}`}
            >
              <span className="mono small">{index + 1}</span>
              <span>{ORDER_LABELS[id] ?? id}</span>
              <span className="reorder-actions">
                <button
                  type="button"
                  className="btn btn-quiet btn-small"
                  onClick={() => moveInOrder(id, -1)}
                  disabled={index === 0}
                  data-testid={`move-up-${id}`}
                >
                  Up
                </button>
                <button
                  type="button"
                  className="btn btn-quiet btn-small"
                  onClick={() => moveInOrder(id, 1)}
                  disabled={index === order.length - 1}
                  data-testid={`move-down-${id}`}
                >
                  Down
                </button>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="canvas-heading">
        <div className="section-head">
          <h2 id="canvas-heading">Canvas click</h2>
          <span className="section-note">Coordinates are relative to the canvas</span>
        </div>
        <div className="canvas-wrap">
          <canvas
            ref={canvasRef}
            width={240}
            height={140}
            role="img"
            aria-label="Grid used for coordinate practice"
            className="canvas"
            data-testid="canvas"
            onClick={(event) => {
              const { offsetX, offsetY } = event.nativeEvent
              setCanvasResult(`x=${Math.round(offsetX)}, y=${Math.round(offsetY)}`)
            }}
          />
          <p className="mono small" data-testid="canvas-result">
            {canvasResult}
          </p>
        </div>
      </section>
    </ModulePage>
  )
}
