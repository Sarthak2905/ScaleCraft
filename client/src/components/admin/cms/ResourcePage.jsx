// Generic admin page for one content type: list, search, filter, drag-to-reorder,
// publish/feature toggles, create/edit in a slide-over, delete with confirmation.
// <ResourcePage resource="services" /> — everything else comes from cmsConfig.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiMenu as FiGrip, FiInfo } from 'react-icons/fi'
import PageHeader from '../PageHeader'
import SlideOver from '../SlideOver'
import ConfirmDialog from '../ConfirmDialog'
import ResourceForm, { FORM_ID } from './ResourceForm'
import { Switch } from '../fields/FormField'
import { Skeleton } from '../../ui/Skeleton'
import { ErrorState } from '../../ui/QueryState'
import { CMS } from '../../../lib/cmsConfig'
import { getServiceIcon } from '../../../lib/icons'
import { optimizedImage } from '../../../lib/image'
import { useAdminList, useDeleteItem, useToggleField, useReorder } from '../../../hooks/useCms'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
]

// Small picture at the start of each row. Broken image URL → falls back to initials.
const Thumb = ({ row }) => {
  const [broken, setBroken] = useState(false)
  useEffect(() => setBroken(false), [row.image])
  if (row.iconName) {
    const Icon = getServiceIcon(row.iconName)
    return (
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${row.gradient} flex items-center justify-center flex-shrink-0`}>
        <Icon className="text-white" size={18} />
      </div>
    )
  }
  if (row.image && !broken) {
    return <img src={optimizedImage(row.image, 96)} alt="" loading="lazy" className={`w-11 h-11 object-cover flex-shrink-0 bg-slate-800 ${row.round ? 'rounded-full' : 'rounded-lg'}`} onError={() => setBroken(true)} />
  }
  const letters = row.initials || row.title?.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div className={`w-11 h-11 flex-shrink-0 bg-gradient-to-br from-indigo-600/60 to-purple-600/60 flex items-center justify-center text-sm font-bold ${row.round ? 'rounded-full' : 'rounded-lg'}`}>
      {letters}
    </div>
  )
}

const Row = ({ item, config, canReorder, onEdit, onDelete, onToggle, togglePending }) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item._id, disabled: !canReorder })
  const row = config.row(item)
  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 px-3 sm:px-4 py-3 bg-slate-900/60 border rounded-xl transition-colors ${
        isDragging ? 'border-indigo-500 shadow-xl shadow-indigo-900/40 relative z-10' : 'border-slate-800 hover:border-slate-700'
      } ${!item.isPublished ? 'opacity-70' : ''}`}
    >
      {canReorder && (
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${row.title}`}
          className="p-1.5 -ml-1 rounded text-slate-500 hover:text-white cursor-grab active:cursor-grabbing touch-none"
        >
          <FiGrip size={16} />
        </button>
      )}
      <Thumb row={row} />
      <button onClick={() => onEdit(item)} className="flex-1 min-w-0 text-left">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm truncate">{row.title}</span>
          {!item.isPublished && <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">Draft</span>}
          {row.badge && <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 hidden sm:inline">{row.badge}</span>}
        </div>
        {row.subtitle && <p className="text-xs text-slate-500 truncate mt-0.5">{row.subtitle}</p>}
      </button>

      {config.toggles?.map(({ field, label, icon: Icon }) => (
        <button
          key={field}
          onClick={() => onToggle(item, field)}
          disabled={togglePending}
          aria-pressed={!!item[field]}
          aria-label={label}
          title={label}
          className={`p-2 rounded-lg transition-colors ${item[field] ? 'text-yellow-400' : 'text-slate-600 hover:text-slate-300'}`}
        >
          <Icon size={16} className={item[field] ? 'fill-yellow-400' : ''} />
        </button>
      ))}
      <div className="hidden sm:flex items-center gap-2" title={item.isPublished ? 'Published' : 'Draft'}>
        <Switch checked={item.isPublished} onChange={() => onToggle(item, 'isPublished')} label={`${item.isPublished ? 'Unpublish' : 'Publish'} ${row.title}`} />
      </div>
      <button onClick={() => onEdit(item)} aria-label={`Edit ${row.title}`} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <FiEdit2 size={15} />
      </button>
      <button onClick={() => onDelete(item)} aria-label={`Delete ${row.title}`} className="p-2 rounded-lg text-slate-400 hover:text-red-300 hover:bg-red-500/10">
        <FiTrash2 size={15} />
      </button>
    </li>
  )
}

const ResourcePage = ({ resource }) => {
  const config = CMS[resource]
  const listQuery = useAdminList(resource)
  const reorder = useReorder(resource)
  const toggle = useToggleField(resource)
  const del = useDeleteItem(resource, config.singular)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null) // null = closed | 'new' | item
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [toDelete, setToDelete] = useState(null)

  const items = useMemo(() => listQuery.data || [], [listQuery.data])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (filter === 'published' && !item.isPublished) return false
      if (filter === 'draft' && item.isPublished) return false
      if (!q) return true
      return config.searchFields.some((f) => String(item[f] ?? '').toLowerCase().includes(q))
    })
  }, [items, search, filter, config])

  // Order is for the WHOLE list, so dragging only makes sense when nothing is hidden
  const canReorder = !search.trim() && filter === 'all' && items.length > 1

  // Datalist suggestions for the form (e.g. existing project categories)
  const suggestions = useMemo(
    () => ({ projectCategories: [...new Set(items.map((i) => i.category).filter(Boolean))].sort() }),
    [items]
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), // small move before drag starts
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }) // Space + arrows
  )

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const from = items.findIndex((i) => i._id === active.id)
    const to = items.findIndex((i) => i._id === over.id)
    reorder.mutate(arrayMove(items, from, to))
  }

  const closePanel = useCallback(() => {
    if (saving) return
    if (dirty) setConfirmDiscard(true)
    else setEditing(null)
  }, [dirty, saving])

  const forceClose = () => {
    setConfirmDiscard(false)
    setDirty(false)
    setEditing(null)
  }

  const counts = { all: items.length, published: items.filter((i) => i.isPublished).length, draft: items.filter((i) => !i.isPublished).length }

  return (
    <div>
      <PageHeader
        title={config.label}
        description={config.description}
        actions={
          <button onClick={() => setEditing('new')} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-medium">
            <FiPlus /> New {config.singular.toLowerCase()}
          </button>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${config.label.toLowerCase()}…`}
            aria-label={`Search ${config.label}`}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex bg-slate-900/60 border border-slate-800 rounded-xl p-1" role="tablist" aria-label="Filter">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              onClick={() => setFilter(value)}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-sm transition ${filter === value ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {label} <span className="text-xs text-slate-500 ml-0.5">{counts[value]}</span>
            </button>
          ))}
        </div>
      </div>

      {items.length > 1 && (
        <p className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <FiInfo size={12} />
          {canReorder ? 'Drag ☰ to change the order on the website.' : 'Clear search and filters to reorder.'}
        </p>
      )}

      {/* List */}
      {listQuery.isPending ? (
        <div className="space-y-2">{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-[70px] rounded-xl" />)}</div>
      ) : listQuery.isError ? (
        <ErrorState error={listQuery.error} onRetry={listQuery.refetch} />
      ) : items.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-700 rounded-2xl">
          <p className="text-slate-400 mb-4">No {config.label.toLowerCase()} yet.</p>
          <button onClick={() => setEditing('new')} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm">
            <FiPlus /> Add the first one
          </button>
        </div>
      ) : visible.length === 0 ? (
        <p className="text-center text-sm text-slate-500 py-12">Nothing matches your search.</p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={visible.map((i) => i._id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-2">
              {visible.map((item) => (
                <Row
                  key={item._id}
                  item={item}
                  config={config}
                  canReorder={canReorder}
                  onEdit={setEditing}
                  onDelete={setToDelete}
                  onToggle={(it, field) => toggle.mutate({ id: it._id, field, value: !it[field] })}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      {/* Create / edit panel */}
      <SlideOver
        open={editing !== null}
        onClose={closePanel}
        title={editing === 'new' ? `New ${config.singular.toLowerCase()}` : `Edit ${config.singular.toLowerCase()}`}
        subtitle={editing && editing !== 'new' ? config.row(editing).title : undefined}
        footer={
          <div className="flex justify-end gap-3">
            <button type="button" onClick={closePanel} disabled={saving} className="px-4 py-2.5 rounded-xl text-sm border border-slate-700 hover:bg-slate-800 disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" form={FORM_ID} disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70">
              {saving ? 'Saving…' : editing === 'new' ? `Create ${config.singular.toLowerCase()}` : 'Save changes'}
            </button>
          </div>
        }
      >
        {editing !== null && (
          <ResourceForm
            key={editing === 'new' ? 'new' : editing._id} // fresh form state per item
            resource={resource}
            config={config}
            item={editing === 'new' ? null : editing}
            suggestions={suggestions}
            onDirtyChange={setDirty}
            onPendingChange={setSaving}
            onSaved={forceClose}
          />
        )}
      </SlideOver>

      <ConfirmDialog
        open={confirmDiscard}
        tone="warning"
        title="Discard changes?"
        message="You have unsaved changes in this form."
        confirmLabel="Discard"
        onConfirm={forceClose}
        onCancel={() => setConfirmDiscard(false)}
      />

      <ConfirmDialog
        open={!!toDelete}
        title={`Delete ${config.singular.toLowerCase()}?`}
        message={toDelete ? `"${config.row(toDelete).title}" will be removed from the website. This can't be undone.` : ''}
        loading={del.isPending}
        onConfirm={() => del.mutate(toDelete._id, { onSuccess: () => setToDelete(null) })}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

export default ResourcePage
