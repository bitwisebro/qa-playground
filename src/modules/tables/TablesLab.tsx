import { useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useStoredState } from '../../core/useStoredState'
import {
  BASE_ROWS,
  CATEGORIES,
  formatPrice,
  sortRows,
  statusFor,
  type Product,
  type SortDirection,
  type SortKey,
} from './tableData'

const PAGE_SIZE = 10

const CONTRACT: ContractRow[] = [
  {
    subject: 'Seed data',
    rule: 'Exactly 57 rows, generated from a fixed seed, newest SKU last',
    expected: 'SKU-0001 through SKU-0057, identical values on every machine',
  },
  {
    subject: 'Search',
    rule: 'Case insensitive match on name, SKU or category',
    expected: 'The summary and the visible row count update together',
  },
  {
    subject: 'Sorting',
    rule: 'Clicking a header sorts ascending, clicking again sorts descending',
    expected: 'aria-sort="ascending" or "descending" on the active header only',
  },
  {
    subject: 'Pagination',
    rule: 'Ten rows per page; the summary reports the visible range',
    expected: 'Showing 11 to 20 of 57 on page two',
  },
  {
    subject: 'Bulk archive',
    rule: 'Archive is disabled until a row is selected; archived rows leave the table',
    expected: 'The summary total drops by the number archived',
  },
  {
    subject: 'Inline stock edit',
    rule: 'Save accepts whole numbers from 0 to 9999 and persists per SKU',
    expected: 'Enter a stock count between 0 and 9999.',
  },
  {
    subject: 'Empty state',
    rule: 'No matching rows replaces the table with an empty state',
    expected: 'No rows match those filters.',
  },
]

interface SortState {
  key: SortKey
  direction: SortDirection
}

function ariaSort(sort: SortState | null, key: SortKey): 'ascending' | 'descending' | undefined {
  if (sort === null || sort.key !== key) return undefined
  return sort.direction === 'asc' ? 'ascending' : 'descending'
}

export function TablesLab() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<SortState | null>(null)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState<{ sku: string; value: string } | null>(null)
  const [editError, setEditError] = useState('')

  const [archived, setArchived] = useStoredState<string[]>('tables-archived', () => [])
  const [overrides, setOverrides] = useStoredState<Record<string, number>>(
    'tables-stock',
    () => ({}),
  )

  const visibleRows: Product[] = BASE_ROWS.filter((row) => !archived.includes(row.sku)).map(
    (row) => {
      const override = overrides[row.sku]
      return override === undefined ? row : { ...row, stock: override }
    },
  )

  const query = search.trim().toLowerCase()
  const filtered = visibleRows.filter((row) => {
    const matchesCategory = category === 'all' || row.category === category
    const matchesSearch =
      query.length === 0 ||
      row.name.toLowerCase().includes(query) ||
      row.sku.toLowerCase().includes(query) ||
      row.category.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })

  const sorted = sort === null ? filtered : sortRows(filtered, sort.key, sort.direction)
  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const pageRows = sorted.slice(startIndex, startIndex + PAGE_SIZE)
  const start = total === 0 ? 0 : startIndex + 1
  const end = Math.min(startIndex + PAGE_SIZE, total)

  function resetPage() {
    setPage(1)
  }

  function toggleSort(key: SortKey) {
    setSort((current) => {
      if (current === null || current.key !== key) {
        return { key, direction: 'asc' }
      }
      return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
    })
    resetPage()
  }

  function toggleSelection(sku: string) {
    setSelected((current) =>
      current.includes(sku) ? current.filter((value) => value !== sku) : [...current, sku],
    )
  }

  function toggleAllOnPage() {
    const pageSkus = pageRows.map((row) => row.sku)
    const allSelected = pageSkus.every((sku) => selected.includes(sku))
    setSelected((current) => {
      if (allSelected) {
        return current.filter((sku) => !pageSkus.includes(sku))
      }
      return [...new Set([...current, ...pageSkus])]
    })
  }

  function archiveSelected() {
    if (selected.length === 0) return
    setArchived([...archived, ...selected])
    setSelected([])
    if (editing !== null && selected.includes(editing.sku)) {
      setEditing(null)
      setEditError('')
    }
  }

  function startEdit(row: Product) {
    setEditing({ sku: row.sku, value: String(row.stock) })
    setEditError('')
  }

  function saveEdit() {
    if (editing === null) return
    const value = Number(editing.value)
    if (!Number.isInteger(value) || value < 0 || value > 9999) {
      setEditError('Enter a stock count between 0 and 9999.')
      return
    }
    setOverrides({ ...overrides, [editing.sku]: value })
    setEditing(null)
    setEditError('')
  }

  const allOnPageSelected =
    pageRows.length > 0 && pageRows.every((row) => selected.includes(row.sku))

  return (
    <ModulePage
      slug="tables"
      title="Tables Lab"
      summary="Fifty-seven seeded products with sorting, search, category filters, pagination, row selection, bulk archive and inline stock editing. Everything except the row selection survives a reload."
      contract={CONTRACT}
    >
      <section className="panel" aria-labelledby="tables-heading">
        <div className="panel-head">
          <h2 id="tables-heading">Product table</h2>
          <span className="mono small" data-testid="tables-summary">
            Showing {start} to {end} of {total}
          </span>
        </div>

        <div className="table-toolbar">
          <div className="toolbar-field">
            <label className="field-label" htmlFor="table-search">
              Search
            </label>
            <input
              id="table-search"
              type="search"
              placeholder="Name, SKU or category"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                resetPage()
              }}
              data-testid="tables-search"
            />
          </div>

          <div className="toolbar-field">
            <label className="field-label" htmlFor="table-category">
              Category
            </label>
            <select
              id="table-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                resetPage()
              }}
              data-testid="tables-category"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('')
              setCategory('all')
              setSort(null)
              resetPage()
            }}
            data-testid="tables-clear"
          >
            Clear filters
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={archiveSelected}
            disabled={selected.length === 0}
            data-testid="archive-selected"
          >
            Archive selected ({selected.length})
          </button>
        </div>

        {total === 0 ? (
          <p className="empty-state" data-testid="tables-empty">
            No rows match those filters.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table" data-testid="tables-grid">
              <caption className="visually-hidden">
                Products. Sorted columns carry aria-sort.
              </caption>
              <thead>
                <tr>
                  <th scope="col">
                    <input
                      type="checkbox"
                      aria-label="Select every row on this page"
                      checked={allOnPageSelected}
                      onChange={toggleAllOnPage}
                      data-testid="select-all"
                    />
                  </th>
                  <th scope="col" aria-sort={ariaSort(sort, 'name')}>
                    <button
                      type="button"
                      className="sort-button"
                      onClick={() => toggleSort('name')}
                      data-testid="sort-name"
                    >
                      Name
                    </button>
                  </th>
                  <th scope="col">SKU</th>
                  <th scope="col">Category</th>
                  <th scope="col" aria-sort={ariaSort(sort, 'price')}>
                    <button
                      type="button"
                      className="sort-button"
                      onClick={() => toggleSort('price')}
                      data-testid="sort-price"
                    >
                      Price
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSort(sort, 'stock')}>
                    <button
                      type="button"
                      className="sort-button"
                      onClick={() => toggleSort('stock')}
                      data-testid="sort-stock"
                    >
                      Stock
                    </button>
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => {
                  const isEditing = editing?.sku === row.sku
                  return (
                    <tr key={row.sku} data-testid={`row-${row.sku}`}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Select ${row.name}`}
                          checked={selected.includes(row.sku)}
                          onChange={() => toggleSelection(row.sku)}
                          data-testid={`select-${row.sku}`}
                        />
                      </td>
                      <td>{row.name}</td>
                      <td className="mono">{row.sku}</td>
                      <td>{row.category}</td>
                      <td className="mono">{formatPrice(row.price)}</td>
                      <td>
                        {isEditing ? (
                          <div className="inline-edit">
                            <label className="visually-hidden" htmlFor={`stock-input-${row.sku}`}>
                              Stock for {row.name}
                            </label>
                            <input
                              id={`stock-input-${row.sku}`}
                              type="number"
                              min={0}
                              max={9999}
                              value={editing?.value ?? ''}
                              onChange={(event) =>
                                setEditing({ sku: row.sku, value: event.target.value })
                              }
                              data-testid={`stock-input-${row.sku}`}
                            />
                            <button
                              type="button"
                              className="btn btn-primary btn-small"
                              onClick={saveEdit}
                              data-testid={`stock-save-${row.sku}`}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-small"
                              onClick={() => {
                                setEditing(null)
                                setEditError('')
                              }}
                              data-testid={`stock-cancel-${row.sku}`}
                            >
                              Cancel
                            </button>
                            {editError !== '' && (
                              <span className="field-error" data-testid="stock-error">
                                {editError}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="mono" data-testid={`stock-${row.sku}`}>
                            {row.stock}
                          </span>
                        )}
                      </td>
                      <td>{statusFor(row.stock)}</td>
                      <td>
                        {!isEditing && (
                          <button
                            type="button"
                            className="btn btn-quiet btn-small"
                            onClick={() => startEdit(row)}
                            data-testid={`edit-stock-${row.sku}`}
                          >
                            Edit stock
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="pager">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            data-testid="page-prev"
          >
            Previous
          </button>
          <span className="mono small" data-testid="page-status">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            data-testid="page-next"
          >
            Next
          </button>
        </div>
      </section>
    </ModulePage>
  )
}
