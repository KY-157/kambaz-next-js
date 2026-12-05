import Link from "next/link";
export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
            <Link href="/labs/lab4">Lab 4: Client Side</Link>
        </li>
        <li>
            <Link href="/labs/lab5">Lab 5</Link>
        </li>
        <li>
            <Link href="/labs/lab6">Lab 6</Link>
        </li>
        <li>
            <Link href="/">Kambaz</Link>
        </li>
        <li>
            <Link href="https://github.com/KY-157/kambaz-next-js">
                Kelly Ann Yuzichuk's GitHub React Poject
            </Link>
        </li>
        <li>
            <Link href="https://github.com/KY-157/webdev-server">
                Kelly Ann Yuzichuk's GitHub Node Server 
            </Link>
        </li>
        <li>
            <Link href="https://webdev-server-ch6-al1t.onrender.com/">
                Root URL of Deployed Server on Render
            </Link>
        </li>
      </ul>
    </div>
  );
}