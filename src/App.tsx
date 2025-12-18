import React, { Suspense, useMemo } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Home from "./components/home";
import CommandPaletteDemo from "./components/command-palette/command-palette-demo";
import {
  CommandPaletteProvider,
  createDemoActions,
} from "@/components/command-palette";

function App() {
  const navigate = useNavigate();

  const actions = useMemo(
    () =>
      createDemoActions({
        onNavigate: (path) => navigate(path),
      }),
    [navigate],
  );

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <div>
        <CommandPaletteDemo />
      </div>
    </Suspense>
  );
}

export default App;
