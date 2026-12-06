import type { Post } from "./types";

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
};
// Monday-based week
const startOfWeek = (d: Date) => addDays(startOfDay(d), -((d.getDay() + 6) % 7));
const fmt = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;

export function postGrouping(posts: Post[], now = new Date()) {
    const today = startOfDay(now);
    const yesterday = addDays(today, -1);
    const lastWeek = addDays(startOfWeek(now), -7);

    const sorted = [...posts].sort(
        (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
    );

    const groups = new Map<string, Post[]>();
    for (const post of sorted) {
        const created = new Date(post.createdAt);
        const day = startOfDay(created);
        let label: string;
        if (+day === +today) label = "Today";
        else if (+day === +yesterday) label = "Yesterday";
        else {
            const weekStart = startOfWeek(created);
            label =
                +weekStart === +lastWeek
                    ? "Last Week"
                    : `${fmt(weekStart)} - ${fmt(addDays(weekStart, 6))}`;
        }
        groups.set(label, [...(groups.get(label) ?? []), post]);
    }
    return Array.from(groups, ([label, items]) => ({ label, posts: items }));
}