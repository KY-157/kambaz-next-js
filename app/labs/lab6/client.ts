import axios from "axios";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;

export interface Todo {
    _id: string;
    title: string;
    completed: boolean;
}

export const findAllTodos = async (): Promise<Todo[]> => {
    const { data } = await axios.get(TODOS_API);
    return data;
};
export const findCompletedTodos = async (): Promise<Todo[]> => {
    const { data } = await axios.get(`${TODOS_API}/completed`);
    return data;
};
export const createTodo = async (title: string): Promise<Todo> => {
    const { data } = await axios.post(TODOS_API, { title, completed: false });
    return data;
};
export const updateTodo = async (todo: Todo): Promise<Todo> => {
    const { data } = await axios.put(`${TODOS_API}/${todo._id}`, todo);
    return data;
};
export const deleteTodo = async (todo: Todo) => {
    const { data } = await axios.delete(`${TODOS_API}/${todo._id}`);
    return data;
};
