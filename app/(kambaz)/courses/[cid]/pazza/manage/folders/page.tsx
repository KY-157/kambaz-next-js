"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import * as client from "../../../../client";
import type { PazzaFolder } from "../../types";

const message = (e: unknown, fallback: string) =>
    (axios.isAxiosError(e) && e.response?.data?.message) || fallback;

export default function ManageFolders() {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";

    const [folders, setFolders] = useState<PazzaFolder[]>([]);
    const [newName, setNewName] = useState("");
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchFolders = async () => {
            try {
                setFolders(await client.findPazzaFolders(courseId));
            } catch {
                setFolders([]);
            }
        };
        if (courseId) fetchFolders();
    }, [courseId]);

    const addFolder = async () => {
        if (!newName.trim()) {
            setError("Folder name is required");
            return;
        }
        try {
            const created = await client.createPazzaFolder(courseId, newName);
            setFolders((current) => [...current, created]);
            setNewName("");
            setError("");
        } catch (e) {
            setError(message(e, "Could not add the folder."));
        }
    };

    const saveEdit = async (folderId: string) => {
        if (!editName.trim()) {
            setError("Folder name is required");
            return;
        }
        try {
            const updated = await client.renamePazzaFolder(folderId, editName);
            setFolders((current) => current.map((f) => (f._id === folderId ? updated : f)));
            setEditingId(null);
            setError("");
        } catch (e) {
            setError(message(e, "Could not rename the folder."));
        }
    };

    const deleteSelected = async () => {
        if (!window.confirm(`Delete ${selectedIds.length} folder(s)?`)) return;
        try {
            await client.deletePazzaFolders(courseId, selectedIds);
            setFolders((current) => current.filter((f) => !selectedIds.includes(f._id)));
            setSelectedIds([]);
            setError("");
        } catch (e) {
            setError(message(e, "Could not delete the folders."));
        }
    };

    const toggleSelected = (id: string) =>
        setSelectedIds((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]));

    return (
        <div id="wd-manage-folders">
            <h2 className="mb-4 text-3xl font-semibold">Configure Class Folders</h2>

            <h3 className="font-semibold">Create new folders:</h3>
            <div className="mb-4 flex gap-2">
                <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Add a folder"
                    className="w-64 rounded border p-2"
                />
                <button type="button" onClick={addFolder} className="rounded bg-blue-600 px-3 py-2 text-white">
                    Add folder
                </button>
            </div>
            {error && <div className="mb-3 text-sm text-red-600">{error}</div>}

            <h3 className="font-semibold">Manage folders:</h3>
            <button
                type="button"
                onClick={deleteSelected}
                disabled={selectedIds.length === 0}
                className="my-2 rounded border px-3 py-1 text-sm disabled:opacity-50"
            >
                Delete selected folders
            </button>

            <ul className="max-w-2xl">
                {folders.map((f) => (
                    <li key={f._id} className="flex items-center justify-between border-b py-1">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(f._id)}
                                onChange={() => toggleSelected(f._id)}
                            />
                            {editingId === f._id ? (
                                <input
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="rounded border px-2 py-0.5"
                                />
                            ) : (
                                <span className="rounded bg-blue-100 px-2 py-0.5">{f.name}</span>
                            )}
                        </label>
                        {editingId === f._id ? (
                            <div className="flex gap-2">
                                <button type="button" onClick={() => saveEdit(f._id)} className="rounded bg-blue-600 px-2 py-0.5 text-sm text-white">
                                    Save
                                </button>
                                <button type="button" onClick={() => { setEditingId(null); setError(""); }} className="rounded border px-2 py-0.5 text-sm">
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => { setEditingId(f._id); setEditName(f.name); setError(""); }}
                                className="rounded border px-2 py-0.5 text-sm"
                            >
                                Edit
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}