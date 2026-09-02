import { useState, useEffect, useRef } from 'react'
import { X, Search, User } from 'lucide-react'
import { OFFICERS_BY_DEPT } from '../../data/Officers'

export default function OfficerSelectModal({ department, onSelect, onClose }) {
    const [query, setQuery] = useState('')
    const inputRef = useRef(null)

    // Focus search on open
    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    // Close on Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [onClose])

    const officers = OFFICERS_BY_DEPT[department] ?? []
    const filtered = officers.filter((o) =>
        o.name.toLowerCase().includes(query.toLowerCase()) ||
        o.designation.toLowerCase().includes(query.toLowerCase())
    )

    return (
        /* Backdrop */
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(2px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
            {/* Modal panel */}
            <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">

                {/* Header */}
                <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-[15px] font-bold text-gray-900 dark:text-gray-100">
                                Select Officer
                            </h3>
                            <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-0.5">
                                {department} Department — {officers.length} officers available
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors -mt-0.5"
                        >
                            <X size={15} />
                        </button>
                    </div>

                    {/* Search */}
                    <div className="relative mt-3">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        <input
                            ref={inputRef}
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search by name or designation..."
                            className="w-full h-[38px] pl-9 pr-3 text-[12.5px] bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 transition-colors"
                        />
                    </div>
                </div>

                {/* Officer list */}
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
                    {filtered.length === 0 ? (
                        <p className="py-10 text-center text-[12px] text-gray-400 dark:text-gray-500">
                            No officers match "{query}"
                        </p>
                    ) : (
                        filtered.map((officer) => (
                            <button
                                key={officer.id}
                                onClick={() => onSelect(officer)}
                                className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors group"
                            >
                                {/* Avatar */}
                                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-200 dark:group-hover:bg-indigo-800/60 transition-colors">
                                    <User size={14} className="text-indigo-500 dark:text-indigo-400" />
                                </div>

                                {/* Name + designation */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-[13px] font-semibold text-gray-800 dark:text-gray-100 leading-tight truncate">
                                        {officer.name}
                                    </p>
                                    <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">
                                        {officer.designation}
                                    </p>
                                </div>

                                {/* ID badge */}
                                <span className="flex-shrink-0 text-[10px] font-mono text-gray-400 dark:text-gray-600 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                                    {officer.id}
                                </span>
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
