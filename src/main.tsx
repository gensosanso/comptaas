import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { SettingsProvider } from "@/lib/settings/context";
import { AccountsProvider } from "@/lib/accounts/context";
import { TiersProvider } from "@/lib/tiers/context";
import { JournalsProvider } from "@/lib/journals/context";
import { AuditProvider } from "@/lib/audit/context";

/* import { TempoDevtools } from 'tempo-devtools'; [deprecated] */
/* TempoDevtools.init() [deprecated] */;

const basename = import.meta.env.BASE_URL;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuditProvider>
      <SettingsProvider>
        <AccountsProvider>
          <TiersProvider>
            <JournalsProvider>
              <BrowserRouter basename={basename}>
                <App />
              </BrowserRouter>
            </JournalsProvider>
          </TiersProvider>
        </AccountsProvider>
      </SettingsProvider>
    </AuditProvider>
  </React.StrictMode>,
);
