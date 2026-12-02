"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-dark btn-sm print:hidden">
      <Printer className="h-3.5 w-3.5" /> Print / save PDF
    </button>
  );
}
