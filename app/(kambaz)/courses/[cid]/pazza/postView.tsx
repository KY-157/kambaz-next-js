"use client";

import { useState } from "react";
import * as client from "../../client";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import RichTextEditor from "./RichTextEditor";
import SafeHtml from "./safeHTML";
import { isInstructorRole, type Post } from "./types";

type Errors = { summary?: string; details?: string; folders?: string; form?: string };

const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export default function PostView({
    post,
    onUpdated,
    onDeleted,
    folderNames,
}: {
    post: Post;
    onUpdated: (post: Post) => void;
    onDeleted: (postId: string) => void;
    folderNames: string[];
}) {
    const { currentUser } = useAccountContext();
    const canManage =
        !!currentUser &&
        (currentUser._id === post.author || isInstructorRole(currentUser.role));

    const [editing, setEditing] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [summary, setSummary] = useState(post.summary);
    const [details, setDetails] = useState(post.details);
    const [folders, setFolders] = useState<string[]>(post.folders);
    const [errors, setErrors] = useState<Errors>({});

    const startEdit = () => {
        setSummary(post.summary);
        setDetails(post.details);
        setFolders(post.folders);
        setErrors({});
        setMenuOpen(false);
        setEditing(true);
    };

    const save = async () => {
        const next: Errors = {};
        if (!summary.trim()) next.summary = "Summary is required";
        if (!details.trim()) next.details = "Details are required";
        if (folders.length === 0) next.folders = "Select at least one folder";
        setErrors(next);
        if (Object.keys(next).length > 0) return;
        try {
            const updated = await client.updatePazzaPost(post._id, { summary, details, folders });
            onUpdated(updated);
            setEditing(false);
        } catch {
            setErrors({ form: "Could not save the post." });
        }
    };

    const remove = async () => {
        setMenuOpen(false);
        if (!window.confirm("Delete this post?")) return;
        try {
            await client.deletePazzaPost(post._id);
            onDeleted(post._id);
        } catch {
            setErrors({ form: "Could not delete the post." });
        }
    };

    const err = (msg?: string) =>
        msg ? <div className="mt-1 text-sm text-red-600">{msg}</div> : null;

    return (
        <div id="wd-post-view" className="rounded border bg-white">
            {/* header: type, views, actions */}
            <div className="flex items-center justify-between border-b px-3 py-2">
                <span className="font-semibold">{post.type === "QUESTION" ? "Question" : "Note"}</span>
                <div className="flex items-center gap-3">
                    <span className="rounded bg-gray-700 px-2 py-0.5 text-sm text-white">
                        {post.viewCount} {post.viewCount === 1 ? "view" : "views"}
                    </span>
                    {canManage && (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setMenuOpen((v) => !v)}
                                className="rounded border px-2 py-0.5 text-sm"
                            >
                                Actions ▾
                            </button>
                            {menuOpen && (
                                <div className="absolute right-0 z-10 mt-1 w-28 rounded border bg-white shadow">
                                    <button type="button" onClick={startEdit} className="block w-full px-3 py-1 text-left hover:bg-gray-100">
                                        Edit
                                    </button>
                                    <button type="button" onClick={remove} className="block w-full px-3 py-1 text-left text-red-600 hover:bg-gray-100">
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="p-4">
                {editing ? (
                    <div className="space-y-3">
                        <div>
                            <input
                                value={summary}
                                maxLength={100}
                                onChange={(e) => setSummary(e.target.value)}
                                className="w-full rounded border p-2 text-xl font-bold"
                            />
                            {err(errors.summary)}
                        </div>
                        <div>
                            {folderNames.map((f) => (
                                <label
                                    key={f}
                                    className={`mr-2 inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-sm ${
                                        folders.includes(f) ? "bg-blue-600 text-white" : "bg-blue-100"
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={folders.includes(f)}
                                        onChange={() => setFolders((list) => toggle(list, f))}
                                    />
                                    {f}
                                </label>
                            ))}
                            {err(errors.folders)}
                        </div>
                        <div>
                            <RichTextEditor initialContent={post.details} onChange={setDetails} />
                            {err(errors.details)}
                        </div>
                        {err(errors.form)}
                        <div className="flex gap-2">
                            <button type="button" onClick={save} className="rounded bg-blue-600 px-4 py-2 text-white">
                                Save
                            </button>
                            <button type="button" onClick={() => setEditing(false)} className="rounded border px-4 py-2">
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <h2 className="mb-2 text-3xl font-bold">{post.summary}</h2>
                        <SafeHtml html={post.details} />
                        <div className="mt-3">
                            {post.folders.map((f) => (
                                <span key={f} className="mr-2 rounded bg-blue-100 px-2 py-1 text-sm">
                                    {f}
                                </span>
                            ))}
                        </div>
                        <div className="mt-3 text-sm text-gray-600">
                            Posted by <b>{post.authorName}</b> (
                            {isInstructorRole(post.authorRole) ? "Instructor" : "Student"}) on{" "}
                            {new Date(post.createdAt).toLocaleString()}
                        </div>
                        {err(errors.form)}
                        {canManage && (
                            <button type="button" onClick={startEdit} className="mt-3 rounded bg-blue-600 px-3 py-1 text-white">
                                Edit
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}