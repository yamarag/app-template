import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <main className="p-6">
      <h1 className="text-2xl font-medium">app-template</h1>
      <p>自作アプリの雛形です。ここから画面を作ります。</p>
      <Button className="mt-4" onClick={() => setCount((c) => c + 1)}>
        押した回数：
        <span className="inline-block min-w-[3ch] text-right tabular-nums">{count}</span>
      </Button>
    </main>
  );
}
