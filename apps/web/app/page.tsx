import { defaults } from "softroll";

export default function Home() {
  return (
    <main>
      <h1>Softroll</h1>
      <p>Animated numbers for the web</p>
      <small>{defaults.duration} ms per digit · {defaults.stagger} ms stagger</small>
    </main>
  );
}
