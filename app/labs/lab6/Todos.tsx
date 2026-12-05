"use client";

import { useState, useEffect } from "react";
import * as client from "./client";

export default function Todos() {
    const [todos, setTodos] = useState<client.Todo[]>([]);
    const [title, setTitle] = useState("Learn Mongoose");
    const [error, setError] = useState("");

    const run = async (action: () => Promise<unknown>) => {
        try {
            setError("");
            await action();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Request failed");
        }
    };

    const findAll = () => run(async () => setTodos(await client.findAllTodos()));
    const findCompleted = () =>
        run(async () => setTodos(await client.findCompletedTodos()));
    const create = () =>
        run(async () => {
            await client.createTodo(title);
            setTodos(await client.findAllTodos());
        });
    const toggle = (todo: client.Todo) =>
        run(async () => {
            await client.updateTodo({ ...todo, completed: !todo.completed });
            setTodos(await client.findAllTodos());
        });
    const remove = (todo: client.Todo) =>
        run(async () => {
            await client.deleteTodo(todo);
            setTodos(await client.findAllTodos());
        });

    useEffect(() => {
        findAll();
    }, []);

    return (
        <div id="wd-lab6-todos">
            <h3>Lab 6 Todos (Mongoose CRUD)</h3>
            <button id="wd-find-all-todos" 
                className="me-2 rounded bg-blue-600 px-3 py-1.5 text-center text-sm font-medium text-white"
                onClick={findAll}
            >
                Find all
            </button>
            <button id="wd-find-completed-todos" 
                className="me-2 rounded bg-blue-600 px-3 py-1.5 text-center text-sm font-medium text-white"
                onClick={findCompleted}
            >
                Find completed
            </button>
            <button id="wd-create-todo" 
                className="me-2 rounded bg-green-600 px-3 py-1.5 text-center text-sm font-medium text-white"
                onClick={create}
            >
                Create
            </button>
            <br />
            <input
                id="wd-todo-title"
                className="mb-2 block rounded border border-neutral-300 px-3 py-1.5"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
            {error && <p style={{ color: "red" }}>{error}</p>}
            <ul className="list-group mt-2">
                {todos.map((todo) => (
                    <li key={todo._id} className="list-group-item d-flex align-items-center">
                        <input
                            type="checkbox"
                            className="form-check-input me-2"
                            checked={todo.completed}
                            onChange={() => toggle(todo)}
                        />
                        <span
                            className="flex-grow-1"
                            style={{ textDecoration: todo.completed ? "line-through" : "none" }}
                        >
                            {todo.title}
                        </span>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(todo)}>
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
            <hr />
        </div>
    );
}
