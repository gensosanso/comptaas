import React, { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  Building2,
  Plus,
  Edit,
  Trash2,
  FileText,
  Search,
  Filter,
  Download,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import InvoiceManager from "./InvoiceManager";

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
  paymentTerms: number; // days
  creditLimit?: number;
  isActive: boolean;
  createdAt: Date;
  notes?: string;
}

interface ClientVendorManagerProps {
  onCreateInvoice?: (contact: Contact) => void;
}

const ClientVendorManager: React.FC<ClientVendorManagerProps> = ({
  onCreateInvoice,
}) => {
  const [contacts, setContacts] = useState<Contact[]>([
    {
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
      notes: "Client régulier, paiements ponctuels",
    },
    {
      id: "2",
      type: "vendor",
      name: "Marie Ngono",
      companyName: "Fournitures Ngono SA",
      email: "marie@fournitures-ngono.cm",
      phone: "+237 6 YY YY YY YY",
      address: "456 Rue du Commerce",
      city: "Yaoundé",
      postalCode: "67890",
      country: "Cameroun",
      taxId: "M051987654321",
      vatNumber: "CM987654321",
      paymentTerms: 15,
      isActive: true,
      createdAt: new Date(2023, 1, 20),
      notes: "Fournisseur de matériel de bureau",
    },
    {
      id: "3",
      type: "client",
      name: "Paul Mbarga",
      companyName: "Services Mbarga",
      email: "paul.mbarga@services.cm",
      phone: "+237 6 ZZ ZZ ZZ ZZ",
      address: "789 Boulevard de la Réunification",
      city: "Bafoussam",
      postalCode: "54321",
      country: "Cameroun",
      taxId: "M051122334455",
      vatNumber: "CM112233445",
      paymentTerms: 45,
      creditLimit: 2000000,
      isActive: false,
      createdAt: new Date(2023, 2, 10),
      notes: "Client suspendu - retards de paiement",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [activeTab, setActiveTab] = useState("contacts");
  const [newContact, setNewContact] = useState<Partial<Contact>>({
    type: "client",
    name: "",
    companyName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Cameroun",
    taxId: "",
    vatNumber: "",
    paymentTerms: 30,
    creditLimit: 0,
    isActive: true,
    notes: "",
  });

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || contact.type === typeFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && contact.isActive) ||
      (statusFilter === "inactive" && !contact.isActive);
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleAddContact = () => {
    if (newContact.name && newContact.email) {
      const contact: Contact = {
        id: Date.now().toString(),
        type: newContact.type as "client" | "vendor",
        name: newContact.name,
        companyName: newContact.companyName || "",
        email: newContact.email,
        phone: newContact.phone || "",
        address: newContact.address || "",
        city: newContact.city || "",
        postalCode: newContact.postalCode || "",
        country: newContact.country || "Cameroun",
        taxId: newContact.taxId,
        vatNumber: newContact.vatNumber,
        paymentTerms: newContact.paymentTerms || 30,
        creditLimit: newContact.creditLimit,
        isActive: newContact.isActive ?? true,
        createdAt: new Date(),
        notes: newContact.notes,
      };
      setContacts([...contacts, contact]);
      resetForm();
    }
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setNewContact(contact);
    setIsAddDialogOpen(true);
  };

  const handleUpdateContact = () => {
    if (editingContact && newContact.name && newContact.email) {
      setContacts(
        contacts.map((contact) =>
          contact.id === editingContact.id
            ? ({ ...contact, ...newContact } as Contact)
            : contact,
        ),
      );
      resetForm();
    }
  };

  const handleDeleteContact = (contactId: string) => {
    setContacts(contacts.filter((contact) => contact.id !== contactId));
  };

  const resetForm = () => {
    setNewContact({
      type: "client",
      name: "",
      companyName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
      country: "Cameroun",
      taxId: "",
      vatNumber: "",
      paymentTerms: 30,
      creditLimit: 0,
      isActive: true,
      notes: "",
    });
    setEditingContact(null);
    setIsAddDialogOpen(false);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XAF",
    }).format(amount);
  };

  const getContactTypeBadge = (type: "client" | "vendor") => {
    return type === "client" ? (
      <Badge className="bg-blue-100 text-blue-800">Client</Badge>
    ) : (
      <Badge className="bg-green-100 text-green-800">Fournisseur</Badge>
    );
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-500 text-white">Actif</Badge>
    ) : (
      <Badge className="bg-red-500 text-white">Inactif</Badge>
    );
  };

  return (
    <div className="bg-white min-h-screen p-6">
      <Card className="w-full max-w-7xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-6 w-6" />
            Gestion Clients/Fournisseurs
          </CardTitle>
          <CardDescription>
            Gestion des contacts, informations fiscales et facturation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="contacts">Contacts</TabsTrigger>
              <TabsTrigger value="invoices">Facturation</TabsTrigger>
            </TabsList>

            <TabsContent value="contacts" className="space-y-6">
              {/* Search and Filter Controls */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Rechercher par nom, entreprise ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="client">Clients</SelectItem>
                      <SelectItem value="vendor">Fournisseurs</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="active">Actifs</SelectItem>
                      <SelectItem value="inactive">Inactifs</SelectItem>
                    </SelectContent>
                  </Select>
                  <Dialog
                    open={isAddDialogOpen}
                    onOpenChange={setIsAddDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button onClick={() => setEditingContact(null)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Nouveau contact
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>
                          {editingContact
                            ? "Modifier le contact"
                            : "Nouveau contact"}
                        </DialogTitle>
                        <DialogDescription>
                          {editingContact
                            ? "Modifiez les informations du contact"
                            : "Ajoutez un nouveau client ou fournisseur"}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="type">Type *</Label>
                            <Select
                              value={newContact.type}
                              onValueChange={(value) =>
                                setNewContact({
                                  ...newContact,
                                  type: value as "client" | "vendor",
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="client">Client</SelectItem>
                                <SelectItem value="vendor">
                                  Fournisseur
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="isActive">Statut</Label>
                            <Select
                              value={
                                newContact.isActive ? "active" : "inactive"
                              }
                              onValueChange={(value) =>
                                setNewContact({
                                  ...newContact,
                                  isActive: value === "active",
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Actif</SelectItem>
                                <SelectItem value="inactive">
                                  Inactif
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Nom *</Label>
                            <Input
                              id="name"
                              value={newContact.name || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  name: e.target.value,
                                })
                              }
                              placeholder="Nom du contact"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="companyName">Entreprise</Label>
                            <Input
                              id="companyName"
                              value={newContact.companyName || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  companyName: e.target.value,
                                })
                              }
                              placeholder="Nom de l'entreprise"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                              id="email"
                              type="email"
                              value={newContact.email || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  email: e.target.value,
                                })
                              }
                              placeholder="email@exemple.com"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="phone">Téléphone</Label>
                            <Input
                              id="phone"
                              value={newContact.phone || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  phone: e.target.value,
                                })
                              }
                              placeholder="+237 6 XX XX XX XX"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="address">Adresse</Label>
                          <Input
                            id="address"
                            value={newContact.address || ""}
                            onChange={(e) =>
                              setNewContact({
                                ...newContact,
                                address: e.target.value,
                              })
                            }
                            placeholder="Adresse complète"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="city">Ville</Label>
                            <Input
                              id="city"
                              value={newContact.city || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  city: e.target.value,
                                })
                              }
                              placeholder="Ville"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="postalCode">Code postal</Label>
                            <Input
                              id="postalCode"
                              value={newContact.postalCode || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  postalCode: e.target.value,
                                })
                              }
                              placeholder="12345"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="country">Pays</Label>
                            <Input
                              id="country"
                              value={newContact.country || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  country: e.target.value,
                                })
                              }
                              placeholder="Cameroun"
                            />
                          </div>
                        </div>
                        <Separator />
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="taxId">Numéro contribuable</Label>
                            <Input
                              id="taxId"
                              value={newContact.taxId || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  taxId: e.target.value,
                                })
                              }
                              placeholder="M051234567890"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="vatNumber">Numéro TVA</Label>
                            <Input
                              id="vatNumber"
                              value={newContact.vatNumber || ""}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  vatNumber: e.target.value,
                                })
                              }
                              placeholder="CM123456789"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="paymentTerms">
                              Délai de paiement (jours)
                            </Label>
                            <Input
                              id="paymentTerms"
                              type="number"
                              value={newContact.paymentTerms || 30}
                              onChange={(e) =>
                                setNewContact({
                                  ...newContact,
                                  paymentTerms: parseInt(e.target.value) || 30,
                                })
                              }
                              placeholder="30"
                            />
                          </div>
                          {newContact.type === "client" && (
                            <div className="space-y-2">
                              <Label htmlFor="creditLimit">
                                Limite de crédit (XAF)
                              </Label>
                              <Input
                                id="creditLimit"
                                type="number"
                                value={newContact.creditLimit || 0}
                                onChange={(e) =>
                                  setNewContact({
                                    ...newContact,
                                    creditLimit:
                                      parseFloat(e.target.value) || 0,
                                  })
                                }
                                placeholder="0"
                              />
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="notes">Notes</Label>
                          <Textarea
                            id="notes"
                            value={newContact.notes || ""}
                            onChange={(e) =>
                              setNewContact({
                                ...newContact,
                                notes: e.target.value,
                              })
                            }
                            placeholder="Notes additionnelles..."
                            rows={3}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={resetForm}>
                          Annuler
                        </Button>
                        <Button
                          onClick={
                            editingContact
                              ? handleUpdateContact
                              : handleAddContact
                          }
                          disabled={!newContact.name || !newContact.email}
                        >
                          {editingContact ? "Mettre à jour" : "Créer"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <Separator />

              {/* Contacts Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Nom/Entreprise</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Localisation</TableHead>
                      <TableHead>Informations fiscales</TableHead>
                      <TableHead>Conditions</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContacts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Users className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">
                              Aucun contact trouvé
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredContacts.map((contact) => (
                        <TableRow key={contact.id}>
                          <TableCell>
                            {getContactTypeBadge(contact.type)}
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{contact.name}</div>
                              {contact.companyName && (
                                <div className="text-sm text-gray-500">
                                  {contact.companyName}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-1 text-sm">
                                <Mail className="h-3 w-3" />
                                {contact.email}
                              </div>
                              {contact.phone && (
                                <div className="flex items-center gap-1 text-sm">
                                  <Phone className="h-3 w-3" />
                                  {contact.phone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3" />
                              <div>
                                {contact.city}
                                {contact.city && contact.country && ", "}
                                {contact.country}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1 text-xs">
                              {contact.taxId && (
                                <div>Contrib.: {contact.taxId}</div>
                              )}
                              {contact.vatNumber && (
                                <div>TVA: {contact.vatNumber}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1 text-xs">
                              <div>Paiement: {contact.paymentTerms}j</div>
                              {contact.type === "client" &&
                                contact.creditLimit && (
                                  <div>
                                    Crédit: {formatAmount(contact.creditLimit)}
                                  </div>
                                )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(contact.isActive)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              {contact.type === "client" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => {
                                    setActiveTab("invoices");
                                    onCreateInvoice?.(contact);
                                  }}
                                  title="Créer une facture"
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => handleEditContact(contact)}
                                title="Modifier"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                onClick={() => handleDeleteContact(contact.id)}
                                title="Supprimer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <Card className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {contacts.filter((c) => c.type === "client").length}
                    </div>
                    <div className="text-sm text-gray-500">Clients</div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {contacts.filter((c) => c.type === "vendor").length}
                    </div>
                    <div className="text-sm text-gray-500">Fournisseurs</div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-emerald-600">
                      {contacts.filter((c) => c.isActive).length}
                    </div>
                    <div className="text-sm text-gray-500">Actifs</div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {contacts.filter((c) => !c.isActive).length}
                    </div>
                    <div className="text-sm text-gray-500">Inactifs</div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="invoices">
              <InvoiceManager
                contacts={contacts.filter((c) => c.type === "client")}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientVendorManager;
