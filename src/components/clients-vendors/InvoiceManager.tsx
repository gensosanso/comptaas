import React, { useState } from "react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  CalendarIcon,
  Eye,
  Download,
  Send,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

interface Contact {
  id: string;
  type: "client" | "vendor";
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  taxId?: string;
  vatNumber?: string;
  paymentTerms: number;
  creditLimit?: number;
  isActive: boolean;
  createdAt: Date;
  notes?: string;
}

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface Invoice {
  id: string;
  number: string;
  clientId: string;
  client: Contact;
  date: Date;
  dueDate: Date;
  items: InvoiceItem[];
  subtotal: number;
  vatRate: number; // 19.25% for Cameroon
  vatAmount: number;
  total: number;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  notes?: string;
  createdAt: Date;
  paidAt?: Date;
}

interface JournalEntry {
  id: string;
  invoiceId: string;
  date: Date;
  reference: string;
  description: string;
  entries: {
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
  }[];
}

interface InvoiceManagerProps {
  contacts: Contact[];
}

const InvoiceManager: React.FC<InvoiceManagerProps> = ({ contacts }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: "1",
      number: "FAC-2023-001",
      clientId: "1",
      client: contacts[0] || {
        id: "1",
        type: "client",
        name: "Jean Dupont",
        companyName: "Entreprise Dupont SARL",
        email: "jean.dupont@entreprise.cm",
        phone: "+237 6 XX XX XX XX",
        address: "123 Avenue de la Liberté",
        city: "Douala",
        postalCode: "12345",
        country: "Cameroun",
        taxId: "M051234567890",
        vatNumber: "CM123456789",
        paymentTerms: 30,
        creditLimit: 5000000,
        isActive: true,
        createdAt: new Date(2023, 0, 15),
      },
      date: new Date(2023, 5, 15),
      dueDate: new Date(2023, 6, 15),
      items: [
        {
          id: "1",
          description: "Consultation comptable",
          quantity: 10,
          unitPrice: 50000,
          total: 500000,
        },
        {
          id: "2",
          description: "Formation SYSCOHADA",
          quantity: 1,
          unitPrice: 200000,
          total: 200000,
        },
      ],
      subtotal: 700000,
      vatRate: 19.25,
      vatAmount: 134750,
      total: 834750,
      status: "sent",
      notes: "Facture pour services comptables du mois de juin",
      createdAt: new Date(2023, 5, 15),
    },
  ]);

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({
    clientId: "",
    date: new Date(),
    items: [
      {
        id: "1",
        description: "",
        quantity: 1,
        unitPrice: 0,
        total: 0,
      },
    ],
    vatRate: 19.25,
    status: "draft",
    notes: "",
  });

  const VAT_RATE = 19.25; // Cameroon VAT rate

  const generateInvoiceNumber = () => {
    const year = new Date().getFullYear();
    const count = invoices.length + 1;
    return `FAC-${year}-${count.toString().padStart(3, "0")}`;
  };

  const calculateInvoiceTotals = (items: InvoiceItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const vatAmount = (subtotal * VAT_RATE) / 100;
    const total = subtotal + vatAmount;
    return { subtotal, vatAmount, total };
  };

  const updateItemTotal = (
    itemId: string,
    quantity: number,
    unitPrice: number,
  ) => {
    const updatedItems = (newInvoice.items || []).map((item) =>
      item.id === itemId
        ? { ...item, quantity, unitPrice, total: quantity * unitPrice }
        : item,
    );
    const { subtotal, vatAmount, total } = calculateInvoiceTotals(updatedItems);
    setNewInvoice({
      ...newInvoice,
      items: updatedItems,
      subtotal,
      vatAmount,
      total,
    });
  };

  const addInvoiceItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: "",
      quantity: 1,
      unitPrice: 0,
      total: 0,
    };
    setNewInvoice({
      ...newInvoice,
      items: [...(newInvoice.items || []), newItem],
    });
  };

  const removeInvoiceItem = (itemId: string) => {
    const updatedItems = (newInvoice.items || []).filter(
      (item) => item.id !== itemId,
    );
    const { subtotal, vatAmount, total } = calculateInvoiceTotals(updatedItems);
    setNewInvoice({
      ...newInvoice,
      items: updatedItems,
      subtotal,
      vatAmount,
      total,
    });
  };

  const handleCreateInvoice = () => {
    if (
      newInvoice.clientId &&
      newInvoice.items &&
      newInvoice.items.length > 0
    ) {
      const client = contacts.find((c) => c.id === newInvoice.clientId);
      if (!client) return;

      const dueDate = new Date(newInvoice.date || new Date());
      dueDate.setDate(dueDate.getDate() + client.paymentTerms);

      const invoice: Invoice = {
        id: Date.now().toString(),
        number: generateInvoiceNumber(),
        clientId: newInvoice.clientId,
        client,
        date: newInvoice.date || new Date(),
        dueDate,
        items: newInvoice.items,
        subtotal: newInvoice.subtotal || 0,
        vatRate: VAT_RATE,
        vatAmount: newInvoice.vatAmount || 0,
        total: newInvoice.total || 0,
        status: (newInvoice.status as Invoice["status"]) || "draft",
        notes: newInvoice.notes,
        createdAt: new Date(),
      };

      setInvoices([...invoices, invoice]);
      generateJournalEntry(invoice);
      resetInvoiceForm();
    }
  };

  const generateJournalEntry = (invoice: Invoice) => {
    const journalEntry: JournalEntry = {
      id: Date.now().toString(),
      invoiceId: invoice.id,
      date: invoice.date,
      reference: `JE-${invoice.number}`,
      description: `Facturation client - ${invoice.client.name} - ${invoice.number}`,
      entries: [
        {
          accountCode: "411000",
          accountName: "Clients",
          debit: invoice.total,
          credit: 0,
        },
        {
          accountCode: "701000",
          accountName: "Ventes de produits finis",
          debit: 0,
          credit: invoice.subtotal,
        },
        {
          accountCode: "443000",
          accountName: "État - TVA facturée",
          debit: 0,
          credit: invoice.vatAmount,
        },
      ],
    };

    setJournalEntries([...journalEntries, journalEntry]);
  };

  const resetInvoiceForm = () => {
    setNewInvoice({
      clientId: "",
      date: new Date(),
      items: [
        {
          id: "1",
          description: "",
          quantity: 1,
          unitPrice: 0,
          total: 0,
        },
      ],
      vatRate: 19.25,
      status: "draft",
      notes: "",
    });
    setEditingInvoice(null);
    setIsInvoiceDialogOpen(false);
  };

  const updateInvoiceStatus = (
    invoiceId: string,
    status: Invoice["status"],
  ) => {
    setInvoices(
      invoices.map((invoice) =>
        invoice.id === invoiceId
          ? {
              ...invoice,
              status,
              paidAt: status === "paid" ? new Date() : undefined,
            }
          : invoice,
      ),
    );

    // Generate payment journal entry if marked as paid
    if (status === "paid") {
      const invoice = invoices.find((inv) => inv.id === invoiceId);
      if (invoice) {
        const paymentEntry: JournalEntry = {
          id: Date.now().toString(),
          invoiceId: invoice.id,
          date: new Date(),
          reference: `PAY-${invoice.number}`,
          description: `Paiement facture - ${invoice.client.name} - ${invoice.number}`,
          entries: [
            {
              accountCode: "521000",
              accountName: "Banques",
              debit: invoice.total,
              credit: 0,
            },
            {
              accountCode: "411000",
              accountName: "Clients",
              debit: 0,
              credit: invoice.total,
            },
          ],
        };
        setJournalEntries([...journalEntries, paymentEntry]);
      }
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XAF",
    }).format(amount);
  };

  const getStatusBadge = (status: Invoice["status"]) => {
    switch (status) {
      case "draft":
        return <Badge className="bg-gray-500 text-white">Brouillon</Badge>;
      case "sent":
        return <Badge className="bg-blue-500 text-white">Envoyée</Badge>;
      case "paid":
        return <Badge className="bg-green-500 text-white">Payée</Badge>;
      case "overdue":
        return <Badge className="bg-red-500 text-white">En retard</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-400 text-white">Annulée</Badge>;
      default:
        return <Badge>Inconnu</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-medium">Gestion des factures</h3>
          <p className="text-sm text-gray-600">
            Facturation avec calcul automatique de la TVA (19,25%)
          </p>
        </div>
        <Dialog
          open={isInvoiceDialogOpen}
          onOpenChange={setIsInvoiceDialogOpen}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle facture
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingInvoice ? "Modifier la facture" : "Nouvelle facture"}
              </DialogTitle>
              <DialogDescription>
                Créez une facture avec calcul automatique de la TVA
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              {/* Invoice Header */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client">Client *</Label>
                  <Select
                    value={newInvoice.clientId}
                    onValueChange={(value) =>
                      setNewInvoice({ ...newInvoice, clientId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un client" />
                    </SelectTrigger>
                    <SelectContent>
                      {contacts.map((contact) => (
                        <SelectItem key={contact.id} value={contact.id}>
                          {contact.name}
                          {contact.companyName && ` - ${contact.companyName}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date de facture</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {newInvoice.date
                          ? format(newInvoice.date, "dd/MM/yyyy")
                          : "Sélectionner une date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={newInvoice.date}
                        onSelect={(date) =>
                          setNewInvoice({
                            ...newInvoice,
                            date: date || new Date(),
                          })
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Invoice Items */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Articles/Services</h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addInvoiceItem}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter un article
                  </Button>
                </div>

                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-24">Quantité</TableHead>
                        <TableHead className="w-32">Prix unitaire</TableHead>
                        <TableHead className="w-32">Total</TableHead>
                        <TableHead className="w-12"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(newInvoice.items || []).map((item, index) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => {
                                const updatedItems = [
                                  ...(newInvoice.items || []),
                                ];
                                updatedItems[index] = {
                                  ...item,
                                  description: e.target.value,
                                };
                                setNewInvoice({
                                  ...newInvoice,
                                  items: updatedItems,
                                });
                              }}
                              placeholder="Description de l'article"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) =>
                                updateItemTotal(
                                  item.id,
                                  parseFloat(e.target.value) || 0,
                                  item.unitPrice,
                                )
                              }
                              min="0"
                              step="0.01"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.unitPrice}
                              onChange={(e) =>
                                updateItemTotal(
                                  item.id,
                                  item.quantity,
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              min="0"
                              step="0.01"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">
                              {formatAmount(item.total)}
                            </div>
                          </TableCell>
                          <TableCell>
                            {(newInvoice.items || []).length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeInvoiceItem(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Invoice Totals */}
                <div className="flex justify-end">
                  <div className="w-80 space-y-2">
                    <div className="flex justify-between">
                      <span>Sous-total:</span>
                      <span className="font-medium">
                        {formatAmount(newInvoice.subtotal || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>TVA ({VAT_RATE}%):</span>
                      <span className="font-medium">
                        {formatAmount(newInvoice.vatAmount || 0)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total:</span>
                      <span>{formatAmount(newInvoice.total || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newInvoice.notes || ""}
                  onChange={(e) =>
                    setNewInvoice({ ...newInvoice, notes: e.target.value })
                  }
                  placeholder="Notes additionnelles..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetInvoiceForm}>
                Annuler
              </Button>
              <Button
                onClick={handleCreateInvoice}
                disabled={!newInvoice.clientId || !newInvoice.items?.length}
              >
                Créer la facture
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des factures</CardTitle>
          <CardDescription>
            {invoices.length} facture(s) créée(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Numéro</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Échéance</TableHead>
                <TableHead className="text-right">Montant HT</TableHead>
                <TableHead className="text-right">TVA</TableHead>
                <TableHead className="text-right">Total TTC</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="h-12 w-12 text-gray-400" />
                      <p className="text-gray-500">Aucune facture créée</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {invoice.number}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{invoice.client.name}</div>
                        {invoice.client.companyName && (
                          <div className="text-sm text-gray-500">
                            {invoice.client.companyName}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{format(invoice.date, "dd/MM/yyyy")}</TableCell>
                    <TableCell>
                      <div
                        className={`${
                          invoice.dueDate < new Date() &&
                          invoice.status !== "paid"
                            ? "text-red-600 font-medium"
                            : ""
                        }`}
                      >
                        {format(invoice.dueDate, "dd/MM/yyyy")}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatAmount(invoice.subtotal)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatAmount(invoice.vatAmount)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatAmount(invoice.total)}
                    </TableCell>
                    <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {invoice.status === "draft" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() =>
                              updateInvoiceStatus(invoice.id, "sent")
                            }
                            title="Envoyer"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        )}
                        {(invoice.status === "sent" ||
                          invoice.status === "overdue") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-green-600"
                            onClick={() =>
                              updateInvoiceStatus(invoice.id, "paid")
                            }
                            title="Marquer comme payée"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          title="Voir"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          title="Télécharger PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Journal Entries Generated */}
      {journalEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Écritures comptables générées</CardTitle>
            <CardDescription>
              Écritures automatiquement créées depuis les factures
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {journalEntries.map((entry) => (
                <div key={entry.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-medium">{entry.reference}</h4>
                      <p className="text-sm text-gray-600">
                        {entry.description}
                      </p>
                      <p className="text-xs text-gray-500">
                        {format(entry.date, "dd/MM/yyyy")}
                      </p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      Automatique
                    </Badge>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Compte</TableHead>
                        <TableHead className="text-right">Débit</TableHead>
                        <TableHead className="text-right">Crédit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {entry.entries.map((entryLine, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <div>
                              <code className="text-xs bg-gray-100 px-1 rounded">
                                {entryLine.accountCode}
                              </code>
                              <span className="ml-2">
                                {entryLine.accountName}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {entryLine.debit > 0
                              ? formatAmount(entryLine.debit)
                              : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            {entryLine.credit > 0
                              ? formatAmount(entryLine.credit)
                              : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InvoiceManager;
