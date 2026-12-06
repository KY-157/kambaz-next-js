"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as client from "../../client";
import RichTextEditor from "./RichTextEditor";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import type { Post } from "./types";

type CourseUser = { _id: string; firstName: string; lastName: string; role: string };
type Errors = {
    summary?: string;
    details?: string;
    folders?: string;
    recipients?: string;
    form?: string;
};

const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export default function NewPostScreen({
    courseId,
    courseNumber,
    onCreated,
    onCancel,
    folderNames,
}: {
    courseId: string;
    courseNumber: string;
    onCreated: (post: Post) => void;
    onCancel: () => void;
    folderNames: string[];
}) {
    const { currentUser } = useAccountContext();
    const [type, setType] = useState<"QUESTION" | "NOTE">("QUESTION");
    const [postTo, setPostTo] = useState<"CLASS" | "USERS">("CLASS");
    const [toInstructors, setToInstructors] = useState(false);
    const [visibleTo, setVisibleTo] = useState<string[]>([]);
    const [users, setUsers] = useState<CourseUser[]>([]);
    const [folders, setFolders] = useState<string[]>([]);
    const [summary, setSummary] = useState("");
    const [details, setDetails] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setUsers(await client.findUsersForCourse(courseId));
            } catch {
                setUsers([]);
            }
        };
        if (courseId) fetchUsers();
    }, [courseId]);

    const submit = async () => {
        const next: Errors = {};
        if (!summary.trim()) next.summary = "Summary is required";
        else if (summary.length > 100) next.summary = "Summary must be 100 characters or less";
        if (!details.trim()) next.details = "Details are required";
        if (folders.length === 0) next.folders = "Select at least one folder";
        if (postTo === "USERS" && !toInstructors && visibleTo.length === 0) {
            next.recipients = "Select at least one recipient";
        }
        setErrors(next);
        if (Object.keys(next).length > 0) return;

        setSaving(true);
        try {
            const created = await client.createPazzaPost(courseId, {
                type,
                summary,
                details,
                folders,
                visibility: postTo,
                toInstructors: postTo === "USERS" && toInstructors,
                visibleTo: postTo === "USERS" ? visibleTo : [],
            });
            onCreated(created);
        } catch {
            setErrors({ form: "Could not create the post. Are you signed in?" });
        } finally {
            setSaving(false);
        }
    };

    const err = (msg?: string) =>
        msg ? <div className="mt-1 text-sm text-red-600">{msg}</div> : null;

    return (
        <div id="wd-new-post" className="space-y-4">
            {/* Post type tabs */}
            <div className="flex items-start gap-3">
                <span className="mt-2 font-semibold">Post Type*</span>
                {(["QUESTION", "NOTE"] as const).map((t) => (
                    <label
                        key={t}
                        className={`cursor-pointer rounded border px-4 py-2 ${
                            type === t ? "bg-blue-50 ring-2 ring-blue-500" : "bg-white"
                        }`}
                    >
                        <input
                            type="radio"
                            name="post-type"
                            className="mr-2"
                            checked={type === t}
                            onChange={() => setType(t)}
                        />
                        <span className="font-bold">{t === "QUESTION" ? "Question" : "Note"}</span>
                        <div className="text-xs italic text-gray-500">
                            {t === "QUESTION" ? "if you need an answer" : "if you don't need an answer"}
                        </div>
                    </label>
                ))}
            </div>

            {/* Post To */}
            <div>
                <span className="mr-4 font-semibold">Post To*</span>
                <label className="mr-4">
                    <input type="radio" checked={postTo === "CLASS"} onChange={() => setPostTo("CLASS")} /> Entire Class
                </label>
                <label>
                    <input type="radio" checked={postTo === "USERS"} onChange={() => setPostTo("USERS")} /> Individual Student(s) / Instructor(s)
                </label>
                {postTo === "USERS" && (
                    <div className="mt-2 max-h-40 overflow-y-auto rounded border bg-white p-2">
                        <label className="block font-semibold">
                            <input type="checkbox" checked={toInstructors} onChange={() => setToInstructors((v) => !v)} /> Instructors
                        </label>
                        {users
                            .filter((u) => u._id !== currentUser?._id)
                            .map((u) => (
                                <label key={u._id} className="block">
                                    <input
                                        type="checkbox"
                                        checked={visibleTo.includes(u._id)}
                                        onChange={() => setVisibleTo((list) => toggle(list, u._id))}
                                    />{" "}
                                    {u.firstName} {u.lastName}
                                </label>
                            ))}
                    </div>
                )}
                {err(errors.recipients)}
            </div>

            {/* Folders */}
            <div>
                <span className="mr-4 font-semibold">Select Folder(s)*</span>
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
                <div>
                    <Link href={`/courses/${courseId}/pazza/manage`} className="text-sm">
                        Manage and reorder folders
                    </Link>
                </div>
                {err(errors.folders)}
            </div>

            {/* Summary */}
            <div>
                <label className="mr-4 font-semibold" htmlFor="wd-post-summary">Summary*</label>
                <input
                    id="wd-post-summary"
                    value={summary}
                    maxLength={100}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Enter a one line summary, 100 characters or less"
                    className="w-full rounded border p-2"
                />
                {err(errors.summary)}
            </div>

            {/* Details */}
            <div>
                <div className="mb-1 font-semibold">Details*</div>
                <RichTextEditor onChange={setDetails} />
                {err(errors.details)}
            </div>

            {err(errors.form)}
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={submit}
                    disabled={saving}
                    className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-60"
                >
                    Post My {type === "QUESTION" ? "Question" : "Note"} to {courseNumber}!
                </button>
                <button type="button" onClick={onCancel} className="rounded border px-4 py-2">
                    Cancel
                </button>
            </div>
        </div>
    );
}