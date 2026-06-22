import { ActionPanel } from "./components/ActionPanel";
import { Sidebar } from "./components/Sidebar";
import { Toolbar } from "./components/Toolbar";
import { FamilyGraph } from "./graph/FamilyGraph";

export function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="workspace">
        <Toolbar />
        <section className="graph-area">
          <FamilyGraph />
        </section>
      </main>
      <ActionPanel />
    </div>
  );
}
