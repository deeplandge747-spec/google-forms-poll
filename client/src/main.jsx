import React from "react";
import ReactDOM from "react-dom/client";
import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Builder from "./pages/Builder";
import Viewer from "./pages/Viewer";
import Dashboard from "./pages/Dashboard";
import MyForms from "./pages/MyForms";

const theme = extendTheme({
  fonts: { heading: "Inter, system-ui, sans-serif", body: "Inter, system-ui, sans-serif" },
  initialColorMode: "light",
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <ChakraProvider theme={theme}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="/form/:id" element={<Viewer />} />
        <Route path="/dashboard/:id" element={<Dashboard />} />
        <Route path="/my-forms" element={<MyForms />} />
      </Routes>
    </BrowserRouter>
  </ChakraProvider>
);
