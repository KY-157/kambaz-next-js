"use client";

import { useState } from "react";

export default function ActionsMenu({
    onEdit,
    onDelete,
}: {
    onEdit: () => void;
    onDelete: () => void;
}) {
    const [open, setOpen] = useState(false);
    return (
        <div className="relative">
            <button type="button" onClick={() => setOpen((v) => !v)} className="rounded border px-2 py-0.5 text-sm">
                Actions ▾
            </button>
            {open && (
                <div className="absolute right-0 z-10 mt-1 w-28 rounded border bg-white shadow">
                    <button
                        type="button"
                        onClick={() => { setOpen(false); onEdit(); }}
                        className="block w-full px-3 py-1 text-left hover:bg-gray-100"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => { setOpen(false); onDelete(); }}
                        className="block w-full px-3 py-1 text-left text-red-600 hover:bg-gray-100"
                    >
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}