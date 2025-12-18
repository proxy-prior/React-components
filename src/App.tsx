import { Suspense, useMemo } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Home from "./components/home";
import { CommandPaletteProvider, createDemoActions } from "@/components/command-palette";

function App() {
  const navigate = useNavigate();
  
  const actions = useMemo(() => createDemoActions({
    onNavigate: (path) => navigate(path)
  }), [navigate]);

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <CommandPaletteProvider defaultActions={actions}>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </CommandPaletteProvider>
    </Suspense>
  );
}

export default App;
