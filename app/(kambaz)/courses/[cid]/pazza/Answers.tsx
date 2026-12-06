"use client";

import { useState } from "react";
import * as client from "../../client";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import ActionsMenu from "./ActionsMenu";
import RichTextEditor from "./RichTextEditor";
import SafeHtml from "./safeHTML";
import { isInstructorRole, type Answer, type Post } from "./types";

function AnswerItem({
    post,
    answer,
    onUpdated,
}: {
    post: Post;
    answer: Answer;
    onUpdated: (post: Post) => void;
}) {
    const { currentUser } = useAccountContext();
    const canManage =
        !!currentUser &&
        (isInstructorRole(currentUser.role) || currentUser._id === answer.author);

    const [editing, setEditing] = useState(false);
    const [content, setContent] = useState(answer.content);
    const [error, setError] = useState("");

    const startEdit = () => {
        setContent(answer.content);
        setError("");
        setEditing(true);
    };

    const save = async () => {
        if (!content.trim()) {
            setError("Answer is required");
            return;
        }
        try {
            onUpdated(await client.updatePazzaAnswer(post._id, answer._id, content));
            setEditing(false);
        } catch {
            setError("Could not save the answer.");
        }
    };

    const remove = async () => {
        if (!window.confirm("Delete this answer?")) return;
        try {
            onUpdated(await client.deletePazzaAnswer(post._id, answer._id));
        } catch {
            setError("Could not delete the answer.");
        }
    };

    return (
        <div className="border-t p-3">
            <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
                <span>
                    <b>{answer.authorName}</b> · {new Date(answer.createdAt).toLocaleString()}
                </span>
                {canManage && <ActionsMenu onEdit={startEdit} onDelete={remove} />}
            </div>
            {editing ? (
                <div className="space-y-2">
                    <RichTextEditor initialContent={answer.content} onChange={setContent} />
                    {error && <div className="text-sm text-red-600">{error}</div>}
                    <div className="flex gap-2">
                        <button type="button" onClick={save} className="rounded bg-blue-600 px-3 py-1 text-white">Save</button>
                        <button type="button" onClick={() => setEditing(false)} className="rounded border px-3 py-1">Cancel</button>
                    </div>
                </div>
            ) : (
                <>
                    <SafeHtml html={answer.content} />
                    {error && <div className="text-sm text-red-600">{error}</div>}
                    {canManage && (
                        <button type="button" onClick={startEdit} className="mt-2 rounded bg-blue-600 px-3 py-1 text-sm text-white">
                            Edit
                        </button>
                    )}
                </>
            )}
        </div>
    );
}

function NewAnswer({
    post,
    onUpdated,
    label,
}: {
    post: Post;
    onUpdated: (post: Post) => void;
    label: string;
}) {
    const [content, setContent] = useState("");
    const [error, setError] = useState("");

    const submit = async () => {
        if (!content.trim()) {
            setError("Answer is required");
            return;
        }
        try {
            onUpdated(await client.addPazzaAnswer(post._id, content));
        } catch {
            setError("Could not post the answer.");
        }
    };

    return (
        <div className="space-y-2 border-t p-3">
            <RichTextEditor onChange={setContent} />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <button type="button" onClick={submit} className="rounded bg-blue-600 px-4 py-2 text-white">
                {label}
            </button>
        </div>
    );
}

export default function Answers({
    post,
    onUpdated,
}: {
    post: Post;
    onUpdated: (post: Post) => void;
}) {
    const { currentUser } = useAccountContext();
    if (post.type !== "QUESTION") return null;

    const viewerIsInstructor = !!currentUser && isInstructorRole(currentUser.role);
    const studentAnswers = post.answers.filter((a) => !isInstructorRole(a.authorRole));
    const instructorAnswers = post.answers.filter((a) => isInstructorRole(a.authorRole));

    // Only the matching side may answer, and only while its section is empty.
    const canStudentAnswer = !!currentUser && !viewerIsInstructor && studentAnswers.length === 0;
    const canInstructorAnswer = viewerIsInstructor && instructorAnswers.length === 0;

    return (
        <div id="wd-post-answers" className="space-y-4">
            <section className="rounded border bg-white">
                <h3 className="px-3 py-2 font-semibold">Student&apos;s Answers</h3>
                {studentAnswers.map((a) => (
                    <AnswerItem key={a._id} post={post} answer={a} onUpdated={onUpdated} />
                ))}
                {canStudentAnswer && <NewAnswer post={post} onUpdated={onUpdated} label="Submit" />}
            </section>
            <section className="rounded border bg-white">
                <h3 className="px-3 py-2 font-semibold">Instructor&apos;s Answers</h3>
                {instructorAnswers.map((a) => (
                    <AnswerItem key={a._id} post={post} answer={a} onUpdated={onUpdated} />
                ))}
                {canInstructorAnswer && <NewAnswer post={post} onUpdated={onUpdated} label="Submit" />}
            </section>
        </div>
    );
}