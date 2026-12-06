"use client";

import { useState } from "react";
import * as client from "../../client";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import ActionsMenu from "./ActionsMenu";
import { isInstructorRole, type Followup, type Post } from "./types";

type Children = Map<string | null, Followup[]>;

function TextBox({
    placeholder,
    buttonLabel,
    onSubmit,
    onCancel,
}: {
    placeholder: string;
    buttonLabel: string;
    onSubmit: (text: string) => Promise<void>;
    onCancel?: () => void;
}) {
    const [text, setText] = useState("");
    const [error, setError] = useState("");

    const submit = async () => {
        if (!text.trim()) {
            setError("Text is required");
            return;
        }
        try {
            await onSubmit(text.trim());
            setText("");
            setError("");
        } catch {
            setError("Could not post.");
        }
    };

    return (
        <div className="space-y-1">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={placeholder}
                rows={2}
                className="w-full rounded border p-2 text-sm"
            />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <div className="flex gap-2">
                <button type="button" onClick={submit} className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
                    {buttonLabel}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className="rounded border px-3 py-1 text-sm">
                        Cancel
                    </button>
                )}
            </div>
        </div>
    );
}

function FollowupNode({
    post,
    followup,
    childrenOf,
    onUpdated,
}: {
    post: Post;
    followup: Followup;
    childrenOf: Children;
    onUpdated: (post: Post) => void;
}) {
    const { currentUser } = useAccountContext();
    const canManage =
        !!currentUser &&
        (isInstructorRole(currentUser.role) || currentUser._id === followup.author);
    const isTop = followup.parentId === null;
    const replies = childrenOf.get(followup._id) ?? [];

    const [editing, setEditing] = useState(false);
    const [editText, setEditText] = useState(followup.text);
    const [replying, setReplying] = useState(false);
    const [error, setError] = useState("");

    const saveEdit = async () => {
        if (!editText.trim()) {
            setError("Text is required");
            return;
        }
        try {
            onUpdated(await client.updatePazzaFollowup(post._id, followup._id, editText.trim()));
            setEditing(false);
            setError("");
        } catch {
            setError("Could not save.");
        }
    };

    const remove = async () => {
        if (!window.confirm(replies.length ? "Delete this and all replies?" : "Delete this?")) return;
        try {
            onUpdated(await client.deletePazzaFollowup(post._id, followup._id));
        } catch {
            setError("Could not delete.");
        }
    };

    const setResolved = async (resolved: boolean) => {
        try {
            onUpdated(await client.setPazzaFollowupResolved(post._id, followup._id, resolved));
        } catch {
            setError("Could not update.");
        }
    };

    return (
        <div className={isTop ? "rounded border bg-gray-50 p-3" : "mt-3 border-l-2 pl-3"}>
            {isTop && (
                <div className="mb-2 flex gap-4 text-sm">
                    <label>
                        <input
                            type="radio"
                            name={`resolved-${followup._id}`}
                            checked={followup.resolved}
                            onChange={() => setResolved(true)}
                        />{" "}
                        Resolved
                    </label>
                    <label>
                        <input
                            type="radio"
                            name={`resolved-${followup._id}`}
                            checked={!followup.resolved}
                            onChange={() => setResolved(false)}
                        />{" "}
                        Unresolved
                    </label>
                </div>
            )}
            <div className="flex items-center justify-between text-sm text-gray-600">
                <span>
                    <b>{followup.authorName}</b>
                    {isInstructorRole(followup.authorRole) && " (Instructor)"} ·{" "}
                    {new Date(followup.createdAt).toLocaleString()}
                </span>
                {canManage && (
                    <ActionsMenu
                        onEdit={() => {
                            setEditText(followup.text);
                            setError("");
                            setEditing(true);
                        }}
                        onDelete={remove}
                    />
                )}
            </div>

            {editing ? (
                <div className="mt-1 space-y-1">
                    <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={2}
                        className="w-full rounded border p-2 text-sm"
                    />
                    <div className="flex gap-2">
                        <button type="button" onClick={saveEdit} className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
                            Save
                        </button>
                        <button type="button" onClick={() => setEditing(false)} className="rounded border px-3 py-1 text-sm">
                            Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <p className="mt-1 whitespace-pre-wrap">{followup.text}</p>
            )}
            {error && <div className="text-sm text-red-600">{error}</div>}

            {!editing && (
                <div className="mt-1">
                    {replying ? (
                        <TextBox
                            placeholder="Reply..."
                            buttonLabel="Reply"
                            onCancel={() => setReplying(false)}
                            onSubmit={async (text) => {
                                onUpdated(await client.addPazzaFollowup(post._id, text, followup._id));
                                setReplying(false);
                            }}
                        />
                    ) : (
                        <button type="button" onClick={() => setReplying(true)} className="text-sm">
                            Reply
                        </button>
                    )}
                </div>
            )}

            {replies.map((r) => (
                <FollowupNode key={r._id} post={post} followup={r} childrenOf={childrenOf} onUpdated={onUpdated} />
            ))}
        </div>
    );
}

export default function Followups({
    post,
    onUpdated,
}: {
    post: Post;
    onUpdated: (post: Post) => void;
}) {
    // Group the flat list by parent so each node can find its replies.
    const childrenOf: Children = new Map();
    for (const f of post.followups ?? []) {
        childrenOf.set(f.parentId, [...(childrenOf.get(f.parentId) ?? []), f]);
    }
    for (const list of childrenOf.values()) {
        list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    }
    const topLevel = childrenOf.get(null) ?? [];

    return (
        <section id="wd-post-followups" className="rounded border bg-white p-3">
            <h3 className="mb-2 font-semibold">
                Followup discussions{" "}
                <span className="text-sm font-normal italic text-gray-500">for lingering questions and comments</span>
            </h3>
            <div className="space-y-3">
                {topLevel.map((f) => (
                    <FollowupNode key={f._id} post={post} followup={f} childrenOf={childrenOf} onUpdated={onUpdated} />
                ))}
            </div>
            <div className="mt-4">
                <div className="mb-1 text-sm">Start a new followup discussion</div>
                <TextBox
                    placeholder="Compose a new followup discussion"
                    buttonLabel="Post"
                    onSubmit={async (text) => {
                        onUpdated(await client.addPazzaFollowup(post._id, text, null));
                    }}
                />
            </div>
        </section>
    );
}