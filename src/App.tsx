import { Suspense } from "react";
import { useRoutes, Routes, Route } from "react-router-dom";
import Home from "./components/home";
import FinancialStatementsManager from "./components/financial-statements/FinancialStatementsManager";
import ClientVendorManager from "./components/clients-vendors/ClientVendorManager";
import AdvancedAnalyticsDashboard from "./components/analytics/AdvancedAnalyticsDashboard";
import ChartOfAccountsManager from "./components/ChartOfAccounts/ChartOfAccountsManager";
import JournalEntryForm from "./components/transactions/JournalEntryForm";
import ValidationWorkflow from "./components/accounting/ValidationWorkflow";
import PeriodEndClosing from "./components/accounting/PeriodEndClosing";
import AuditTrail from "./components/accounting/AuditTrail";
import AccountReconciliation from "./components/accounting/AccountReconciliation";
import DataBackupRestore from "./components/data-management/DataBackupRestore";
import DataImportExport from "./components/data-management/DataImportExport";
import CustomReportsManager from "./components/reports/CustomReportsManager";
import ReportsManager from "./components/reports/ReportsManager";
import AgingReport from "./components/reports/AgingReport";
import PartyAgingReport from "./components/reports/PartyAgingReport";
import TrialBalance from "./components/reports/TrialBalance";
import AlertsCenter from "./components/alerts/AlertsCenter";
import TrialBalanceDetailed from "./components/reports/TrialBalanceDetailed";
import CashPlan from "./components/treasury/CashPlan";
import MultiUserSync from "./components/collaboration/MultiUserSync";
import DashboardLayout from "./components/layout/DashboardLayout";
import SettingsPage from "./components/settings/SettingsPage";
import JournalsManager from "./components/journals/JournalsManager";
import InvoiceForm from "./components/invoicing/InvoiceForm";

function App() {
  return (
    <Suspense fallback={<p>Chargement...</p>}>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/journal-entries"
            element={
              <DashboardLayout>
                <JournalEntryForm />
              </DashboardLayout>
            }
          />
          <Route
            path="/journals"
            element={
              <DashboardLayout>
                <JournalsManager />
              </DashboardLayout>
            }
          />
          <Route
            path="/chart-of-accounts"
            element={
              <DashboardLayout>
                <ChartOfAccountsManager />
              </DashboardLayout>
            }
          />
          <Route
            path="/financial-statements"
            element={
              <DashboardLayout>
                <FinancialStatementsManager />
              </DashboardLayout>
            }
          />
          <Route
            path="/clients-vendors"
            element={
              <DashboardLayout>
                <ClientVendorManager />
              </DashboardLayout>
            }
          />
          <Route
            path="/analytics"
            element={
              <DashboardLayout>
                <AdvancedAnalyticsDashboard />
              </DashboardLayout>
            }
          />
          <Route
            path="/validation"
            element={
              <DashboardLayout>
                <ValidationWorkflow />
              </DashboardLayout>
            }
          />
          <Route
            path="/period-closing"
            element={
              <DashboardLayout>
                <PeriodEndClosing />
              </DashboardLayout>
            }
          />
          <Route
            path="/audit-trail"
            element={
              <DashboardLayout>
                <AuditTrail />
              </DashboardLayout>
            }
          />
          <Route
            path="/reconciliation"
            element={
              <DashboardLayout>
                <AccountReconciliation />
              </DashboardLayout>
            }
          />
          <Route
            path="/backup-restore"
            element={
              <DashboardLayout>
                <DataBackupRestore />
              </DashboardLayout>
            }
          />
          <Route
            path="/import-export"
            element={
              <DashboardLayout>
                <DataImportExport />
              </DashboardLayout>
            }
          />
          <Route
            path="/settings"
            element={
              <DashboardLayout>
                <SettingsPage />
              </DashboardLayout>
            }
          />
          <Route
            path="/reports"
            element={
              <DashboardLayout>
                <ReportsManager />
              </DashboardLayout>
            }
          />
          <Route
            path="/reports/aging"
            element={
              <DashboardLayout>
                <AgingReport />
              </DashboardLayout>
            }
          />
          <Route
            path="/reports/party-aging"
            element={
              <DashboardLayout>
                <PartyAgingReport />
              </DashboardLayout>
            }
          />
          <Route
            path="/reports/trial-balance"
            element={
              <DashboardLayout>
                <TrialBalance />
              </DashboardLayout>
            }
          />
          <Route
            path="/reports/trial-balance-detailed"
            element={
              <DashboardLayout>
                <TrialBalanceDetailed />
              </DashboardLayout>
            }
          />
          <Route
            path="/alerts"
            element={
              <DashboardLayout>
                <AlertsCenter />
              </DashboardLayout>
            }
          />
          <Route
            path="/cash-plan"
            element={
              <DashboardLayout>
                <CashPlan />
              </DashboardLayout>
            }
          />
          <Route
            path="/invoicing"
            element={
              <DashboardLayout>
                <InvoiceForm />
              </DashboardLayout>
            }
          />
          <Route
            path="/collaboration"
            element={
              <DashboardLayout>
                <MultiUserSync />
              </DashboardLayout>
            }
          />
          <Route
            path="/users"
            element={
              <DashboardLayout>
                <MultiUserSync />
              </DashboardLayout>
            }
          />
          <Route
            path="/sync"
            element={
              <DashboardLayout>
                <MultiUserSync />
              </DashboardLayout>
            }
          />
        </Routes>
        {/* {import.meta.env.VITE_TEMPO === "true" && useRoutes(routes)} */}
      </>
    </Suspense>
  );
}

export default App;