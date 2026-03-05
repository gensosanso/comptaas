import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CalendarIcon, FileText } from 'lucide-react';
import { format, subMonths, getMonth, getYear } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useJournals } from '@/lib/journals/context';
import { useSettings } from '@/lib/settings/context';
import { Input } from '@/components/ui/input';

const VatDeclaration = () => {
  const { entries } = useJournals();
  const { settings } = useSettings();

  const [selectedDate, setSelectedDate] = useState(subMonths(new Date(), 1)); // Default to previous month
  const [previousVatCredit, setPreviousVatCredit] = useState(0); // For now, manually entered

  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(2000, i, 1); // Use a fixed year for month names
    return { value: format(date, 'MM', { locale: fr }), label: format(date, 'MMMM', { locale: fr }) };
  });
  const years = Array.from({ length: 5 }, (_, i) => String(getYear(new Date()) - i)); // Last 5 years

  const currentMonth = format(selectedDate, 'MM', { locale: fr });
  const currentYear = String(getYear(selectedDate));

  const calculateVat = useMemo(() => {
    let collectedVat = 0;
    let deductibleVat = 0;

    const selectedMonth = getMonth(selectedDate);
    const selectedYear = getYear(selectedDate);

    // OHADA VAT Accounts (simplified examples, will need actual chart of accounts for precision)
    // 4451: État, TVA collectée
    // 4452: État, TVA déductible sur achats
    // 4454: État, TVA déductible sur immobilisations

    const collectedVatAccountPrefix = '4451'; // Example account for collected VAT
    const deductibleVatAccountPrefixes = ['4452', '4454']; // Example accounts for deductible VAT

    // 1. Calculate Collected VAT from Invoices (Sales)
    if (settings.invoices) {
      settings.invoices.forEach(invoice => {
        const invoiceDate = new Date(invoice.issueDate);
        if (getMonth(invoiceDate) === selectedMonth && getYear(invoiceDate) === selectedYear) {
          collectedVat += invoice.taxAmount || 0;
        }
      });
    }

    // 2. Calculate Deductible VAT from Journal Entries (Purchases, Investments)
    entries.forEach(entry => {
      const entryDate = new Date(entry.date);
      if (getMonth(entryDate) === selectedMonth && getYear(entryDate) === selectedYear) {
        entry.lignes.forEach(line => {
          const code = line.compteCode || "";
          if (deductibleVatAccountPrefixes.some(prefix => code.startsWith(prefix))) {
            deductibleVat += line.debit;
          }
          // Optionally, handle collected VAT from entries if not solely from invoices
          if (code.startsWith(collectedVatAccountPrefix)) {
            // This case should ideally be covered by invoices, but keeping it for completeness if direct entries exist
            collectedVat += line.credit;
          }
        });
      }
    });
    
    const netVat = collectedVat - deductibleVat;
    let vatDue = 0;
    let newVatCredit = 0;

    if (netVat >= previousVatCredit) {
      vatDue = netVat - previousVatCredit;
      newVatCredit = 0;
    } else {
      vatDue = 0;
      newVatCredit = previousVatCredit - netVat;
    }

    return { collectedVat, deductibleVat, netVat, vatDue, newVatCredit };
  }, [selectedDate, entries, settings.invoices, previousVatCredit]);

  const { collectedVat, deductibleVat, netVat, vatDue, newVatCredit } = calculateVat;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <FileText className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Déclaration Mensuelle de TVA</h1>
          <p className="text-muted-foreground">
            Générez votre déclaration de TVA conforme aux exigences OHADA (Cameroun).
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sélection de la Période et Crédit Antérieur</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <Label htmlFor="month-select">Mois</Label>
              <Select
                value={currentMonth}
                onValueChange={(value) => {
                  const newDate = new Date(selectedDate);
                  newDate.setMonth(parseInt(value) - 1);
                  setSelectedDate(newDate);
                }}
              >
                <SelectTrigger id="month-select">
                  <SelectValue placeholder="Sélectionner un mois" />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="year-select">Année</Label>
              <Select
                value={currentYear}
                onValueChange={(value) => {
                  const newDate = new Date(selectedDate);
                  newDate.setFullYear(parseInt(value));
                  setSelectedDate(newDate);
                }}
              >
                <SelectTrigger id="year-select">
                  <SelectValue placeholder="Sélectionner une année" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="previous-vat-credit">Crédit de TVA Antérieur</Label>
              <Input
                id="previous-vat-credit"
                type="number"
                value={previousVatCredit}
                onChange={(e) => setPreviousVatCredit(parseFloat(e.target.value))}
                placeholder="0.00"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Calcul de la TVA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <Label className="text-lg">TVA Collectée (ventes)</Label>
            <span className="text-lg font-semibold">{collectedVat.toFixed(2)} XAF</span>
          </div>
          <div className="flex justify-between items-center">
            <Label className="text-lg">TVA Déductible (achats)</Label>
            <span className="text-lg font-semibold">{deductibleVat.toFixed(2)} XAF</span>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <Label className="text-xl font-bold">TVA Nette (Collectée - Déductible)</Label>
            <span className="text-xl font-bold">{netVat.toFixed(2)} XAF</span>
          </div>
          <div className="flex justify-between items-center text-muted-foreground">
            <Label className="text-lg">Crédit de TVA Antérieur</Label>
            <span className="text-lg font-semibold">{previousVatCredit.toFixed(2)} XAF</span>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <Label className="text-2xl font-bold">TVA à Payer (ou Crédit à Reporter)</Label>
            <span className="text-2xl font-bold text-primary">
              {vatDue > 0 ? `${vatDue.toFixed(2)} XAF` : `Crédit: ${newVatCredit.toFixed(2)} XAF`}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline">
          <FileText className="h-4 w-4 mr-2" /> Exporter PDF
        </Button>
        <Button>
          <FileText className="h-4 w-4 mr-2" /> Enregistrer Déclaration
        </Button>
      </div>
    </div>
  );
};

export default VatDeclaration;
