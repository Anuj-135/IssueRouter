import { useState } from 'react'
import {
    ChevronUp,
    ChevronDown,
    TrendingUp,
    TrendingDown,
    Minus,
    X as XIcon,
    ShieldCheck,
    Mail,
    Trash2,
    Sparkles,
    Building2,
    MapPin,
    User,
} from 'lucide-react'
import { useIssues } from '../../context/IssueContext'
import OfficerSelectModal from './OfficerSelectModal'

/* ── Priority label config ───────────────────────────────── */
const PRIORITY_CONFIG = {
    1: { label: 'Critical', cls: 'bg-red-100 text-red-600 border border-red-200' },
    2: { label: 'High',     cls: 'bg-orange-100 text-orange-600 border border-orange-200' },
    3: { label: 'Medium',   cls: 'bg-yellow-100 text-yellow-700 border border-yellow-200' },
    4: { label: 'Low',      cls: 'bg-gray-100 text-gray-500 border border-gray-200' },
}

/* ── Status badge config ─────────────────────────────────── */
const STATUS_CONFIG = {
    pending:    { label: 'Pending',     cls: 'bg-amber-50 text-amber-600 border border-amber-200' },
    inprogress: { label: 'In Progress', cls: 'bg-blue-50 text-blue-600 border border-blue-200' },
    resolved:   { label: 'Resolved',    cls: 'bg-green-50 text-green-600 border border-green-200' },
}

/* ── Left-border accent per priority ─────────────────────── */
const BORDER_ACCENT = {
    1: 'border-l-red-400',
    2: 'border-l-orange-400',
    3: 'border-l-yellow-400',
    4: 'border-l-gray-300',
}

function TrendIcon({ trend }) {
    if (trend === 'up')   return <TrendingUp  size={18} className="text-red-500" />
    if (trend === 'down') return <TrendingDown size={18} className="text-green-500" />
    return <Minus size={18} className="text-gray-400" />
}

export default function ClusterCard({ cluster, rank }) {
    const { assignments, assignOfficer, discardIssue, discarded } = useIssues()
    const [expanded,     setExpanded]     = useState(false)
    const [showModal,    setShowModal]    = useState(false)

    // Derive state from context
    const assignedOfficer = assignments[cluster.cluster_id]
    const isDiscarded     = discarded.has(cluster.cluster_id)

    // Derive current status from context-driven issues list
    const currentStatus = assignedOfficer
        ? (cluster.status === 'resolved' ? 'resolved' : 'inprogress')
        : cluster.status

    const priority = PRIORITY_CONFIG[cluster.priority] ?? PRIORITY_CONFIG[4]
    const status   = STATUS_CONFIG[currentStatus]       ?? STATUS_CONFIG['pending']
    const accent   = BORDER_ACCENT[cluster.priority]    ?? BORDER_ACCENT[4]

    // Don't render if discarded
    if (isDiscarded) return null

    const handleOfficerSelect = (officer) => {
        assignOfficer(cluster.cluster_id, officer)
        setShowModal(false)
    }

    return (
        <>
            <div className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 border-l-4 ${accent} overflow-hidden shadow-sm hover:shadow-md transition-shadow`}>

                {/* ── Top section ───────────────────────────────── */}
                <div className="p-4 space-y-3">

                    {/* Row 1: rank + priority badge + status badge */}
                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500">#{rank}</span>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${priority.cls}`}>
                            • {priority.label}
                        </span>
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${status.cls}`}>
                            {status.label}
                        </span>
                    </div>

                    {/* Problem title */}
                    <p className="text-[14px] font-bold text-gray-900 dark:text-gray-100 leading-snug">
                        {cluster.problem}
                    </p>

                    {/* Summary */}
                    <p className="text-[12px] text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
                        {cluster.summary}
                    </p>

                    {/* Department + Location chips */}
                    <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 px-2 py-0.5 rounded-full font-medium">
                            <Building2 size={10} /> {cluster.department}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-300 border border-teal-100 dark:border-teal-800 px-2 py-0.5 rounded-full font-medium">
                            <MapPin size={10} /> {cluster.location.split(',')[0]}
                        </span>
                    </div>
                </div>

                {/* ── Stats row ─────────────────────────────────── */}
                <div className="grid grid-cols-3 border-t border-gray-100 dark:border-gray-700">
                    <div className="py-3 text-center border-r border-gray-100 dark:border-gray-700">
                        <p className="text-[17px] font-bold text-gray-800 dark:text-gray-100">{cluster.complaint_count.toLocaleString()}</p>
                        <p className="text-[10px] uppercase tracking-wide text-gray-400 mt-0.5">Complaints</p>
                    </div>
                    <div className="py-3 text-center border-r border-gray-100 dark:border-gray-700">
                        <p className="text-[17px] font-bold text-gray-800 dark:text-gray-100">{cluster.rt_reach.toLocaleString()}</p>
                        <p className="text-[10px] uppercase tracking-wide text-gray-400 mt-0.5">RT Reach</p>
                    </div>
                    <div className="py-3 flex flex-col items-center justify-center">
                        <TrendIcon trend={cluster.trend} />
                        <p className="text-[10px] uppercase tracking-wide text-gray-400 mt-0.5">Trend</p>
                    </div>
                </div>

                {/* ── Expand / Collapse toggle ───────────────────── */}
                <button
                    onClick={() => setExpanded(e => !e)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 text-[12px] text-indigo-500 dark:text-indigo-400 bg-gray-50 dark:bg-gray-900/40 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border-t border-gray-100 dark:border-gray-700 transition-colors font-medium"
                >
                    {expanded
                        ? <><ChevronUp size={13} /> Hide details</>
                        : <><ChevronDown size={13} /> View details + tweets</>
                    }
                </button>

                {/* ── Expandable details ─────────────────────────── */}
                {expanded && (
                    <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 px-4 pt-4 pb-4 space-y-4">

                        {/* Metadata rows */}
                        <div className="space-y-2 text-[12px]">
                            <div className="flex gap-3">
                                <span className="text-gray-400 dark:text-gray-500 w-28 flex-shrink-0">Cluster ID</span>
                                <span className="text-gray-700 dark:text-gray-300 font-mono">{cluster.cluster_id}</span>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-gray-400 dark:text-gray-500 w-28 flex-shrink-0">Full location</span>
                                <span className="text-gray-700 dark:text-gray-300">{cluster.location}</span>
                            </div>
                            <div className="flex gap-3">
                                <span className="text-gray-400 dark:text-gray-500 w-28 flex-shrink-0">Time window</span>
                                <span className="text-gray-700 dark:text-gray-300">{cluster.time_window}</span>
                            </div>
                        </div>

                        {/* AI Recommendation box */}
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl px-3 py-3">
                            <p className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-1.5 uppercase tracking-wider">
                                <Sparkles size={12} />
                                AI Recommendation
                            </p>
                            <p className="text-[12px] text-indigo-700 dark:text-indigo-300 leading-relaxed">
                                {cluster.recommended_action}
                            </p>
                        </div>

                        {/* Sample tweets */}
                        <div>
                            <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-2 flex items-center gap-1 font-medium">
                                <XIcon size={11} />
                                Sample tweets
                            </p>
                            <div className="space-y-2">
                                {cluster.sample_tweets.map((tweet, i) => (
                                    <div key={i} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2">
                                        <p className="text-[11px] font-semibold text-blue-500 dark:text-blue-400 mb-0.5">{tweet.handle}</p>
                                        <p className="text-[12px] text-gray-600 dark:text-gray-300 leading-relaxed">{tweet.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ── Action buttons ───────────────────────── */}
                        <div className="space-y-2 pt-1">

                            {/* Assigned officer pill — shown after assignment */}
                            {assignedOfficer && (
                                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
                                    <div className="w-7 h-7 rounded-full bg-indigo-200 dark:bg-indigo-800/60 flex items-center justify-center flex-shrink-0">
                                        <User size={13} className="text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[12px] font-semibold text-indigo-700 dark:text-indigo-300 leading-tight truncate">
                                            {assignedOfficer.name}
                                        </p>
                                        <p className="text-[10px] text-indigo-400 dark:text-indigo-500 truncate">
                                            {assignedOfficer.designation} · {assignedOfficer.id}
                                        </p>
                                    </div>
                                    <span className="flex-shrink-0 text-[10px] font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border border-green-100 dark:border-green-800 px-1.5 py-0.5 rounded-full">
                                        Assigned
                                    </span>
                                </div>
                            )}

                            {/* Assign Officer — filled indigo (or re-assign if already assigned) */}
                            <button
                                onClick={() => setShowModal(true)}
                                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold transition-all active:scale-[0.98] ${
                                    assignedOfficer
                                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                                }`}
                            >
                                <ShieldCheck size={15} />
                                {assignedOfficer ? 'Reassign Officer' : 'Assign Officer'}
                            </button>

                            {/* Mail Department — outlined */}
                            <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 active:scale-[0.98] transition-all">
                                <Mail size={15} />
                                Mail {cluster.department} Department
                            </button>

                            {/* Discard — outlined red */}
                            <button
                                onClick={() => discardIssue(cluster.cluster_id)}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium border border-red-200 dark:border-red-800 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 active:scale-[0.98] transition-all"
                            >
                                <Trash2 size={15} />
                                Discard Complaint
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Officer selection modal */}
            {showModal && (
                <OfficerSelectModal
                    department={cluster.department}
                    onSelect={handleOfficerSelect}
                    onClose={() => setShowModal(false)}
                />
            )}
        </>
    )
}