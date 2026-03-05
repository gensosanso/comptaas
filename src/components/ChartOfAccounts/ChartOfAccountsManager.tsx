import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  FolderOpen,
  FileText,
  ChevronRight,
  ChevronDown,
  Filter,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAccounts } from "@/lib/accounts/context";

interface Account {
  id: string;
  code: string;
  name: string;
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";
  parentId?: string;
  level: number;
  isActive: boolean;
  description?: string;
}

// Structure complète du plan comptable OHADA/SYSCOHADA 2017
const defaultAccounts: Account[] = [
  // CLASSE 1 - COMPTES DE RESSOURCES DURABLES
  {
    id: "1",
    code: "10",
    name: "Capital et réserves",
    type: "EQUITY",
    level: 1,
    isActive: true,
    description: "Capitaux propres de l'entreprise",
  },
  {
    id: "2",
    code: "101",
    name: "Capital social",
    type: "EQUITY",
    parentId: "1",
    level: 2,
    isActive: true,
    description: "Capital souscrit par les associés",
  },
  {
    id: "3",
    code: "1011",
    name: "Capital souscrit, non appelé",
    type: "EQUITY",
    parentId: "2",
    level: 3,
    isActive: true,
  },
  {
    id: "4",
    code: "1012",
    name: "Capital souscrit, appelé, non versé",
    type: "EQUITY",
    parentId: "2",
    level: 3,
    isActive: true,
  },
  {
    id: "5",
    code: "1013",
    name: "Capital souscrit, appelé, versé",
    type: "EQUITY",
    parentId: "2",
    level: 3,
    isActive: true,
  },
  {
    id: "6",
    code: "106",
    name: "Réserves",
    type: "EQUITY",
    parentId: "1",
    level: 2,
    isActive: true,
    description: "Bénéfices non distribués",
  },
  {
    id: "7",
    code: "1061",
    name: "Réserve légale",
    type: "EQUITY",
    parentId: "6",
    level: 3,
    isActive: true,
  },
  {
    id: "8",
    code: "1063",
    name: "Réserves statutaires",
    type: "EQUITY",
    parentId: "6",
    level: 3,
    isActive: true,
  },
  {
    id: "9",
    code: "1068",
    name: "Autres réserves",
    type: "EQUITY",
    parentId: "6",
    level: 3,
    isActive: true,
  },
  {
    id: "10",
    code: "11",
    name: "Report à nouveau",
    type: "EQUITY",
    level: 1,
    isActive: true,
    description: "Bénéfices ou pertes reportés",
  },
  {
    id: "11",
    code: "12",
    name: "Résultat de l'exercice",
    type: "EQUITY",
    level: 1,
    isActive: true,
    description: "Résultat net de l'exercice en cours",
  },
  {
    id: "12",
    code: "13",
    name: "Subventions d'investissement",
    type: "EQUITY",
    level: 1,
    isActive: true,
  },
  {
    id: "13",
    code: "14",
    name: "Provisions réglementées",
    type: "EQUITY",
    level: 1,
    isActive: true,
  },
  {
    id: "14",
    code: "16",
    name: "Emprunts et dettes assimilées",
    type: "LIABILITY",
    level: 1,
    isActive: true,
    description: "Dettes financières à long terme",
  },
  {
    id: "15",
    code: "161",
    name: "Emprunts obligataires",
    type: "LIABILITY",
    parentId: "14",
    level: 2,
    isActive: true,
  },
  {
    id: "16",
    code: "162",
    name: "Emprunts et dettes auprès des établissements de crédit",
    type: "LIABILITY",
    parentId: "14",
    level: 2,
    isActive: true,
  },
  {
    id: "17",
    code: "17",
    name: "Dettes de crédit-bail et contrats assimilés",
    type: "LIABILITY",
    level: 1,
    isActive: true,
  },
  {
    id: "18",
    code: "18",
    name: "Dettes liées à des participations et comptes de liaison des établissements et sociétés en participation",
    type: "LIABILITY",
    level: 1,
    isActive: true,
  },
  {
    id: "19",
    code: "19",
    name: "Provisions financières pour risques et charges",
    type: "LIABILITY",
    level: 1,
    isActive: true,
  },

  // CLASSE 2 - COMPTES D'ACTIF IMMOBILISÉ
  {
    id: "20",
    code: "20",
    name: "Immobilisations incorporelles",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Actifs sans substance physique",
  },
  {
    id: "21",
    code: "201",
    name: "Frais de développement",
    type: "ASSET",
    parentId: "20",
    level: 2,
    isActive: true,
  },
  {
    id: "22",
    code: "203",
    name: "Logiciels",
    type: "ASSET",
    parentId: "20",
    level: 2,
    isActive: true,
  },
  {
    id: "23",
    code: "205",
    name: "Concessions et droits similaires, brevets, licences, marques",
    type: "ASSET",
    parentId: "20",
    level: 2,
    isActive: true,
  },
  {
    id: "24",
    code: "207",
    name: "Fonds commercial",
    type: "ASSET",
    parentId: "20",
    level: 2,
    isActive: true,
  },
  {
    id: "25",
    code: "21",
    name: "Immobilisations corporelles",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Biens physiques utilisés dans l'exploitation",
  },
  {
    id: "26",
    code: "211",
    name: "Terrains",
    type: "ASSET",
    parentId: "25",
    level: 2,
    isActive: true,
  },
  {
    id: "27",
    code: "212",
    name: "Agencements et aménagements de terrains",
    type: "ASSET",
    parentId: "25",
    level: 2,
    isActive: true,
  },
  {
    id: "28",
    code: "213",
    name: "Constructions",
    type: "ASSET",
    parentId: "25",
    level: 2,
    isActive: true,
  },
  {
    id: "29",
    code: "215",
    name: "Installations techniques, matériel et outillage industriels",
    type: "ASSET",
    parentId: "25",
    level: 2,
    isActive: true,
  },
  {
    id: "30",
    code: "218",
    name: "Matériel de transport",
    type: "ASSET",
    parentId: "25",
    level: 2,
    isActive: true,
  },
  {
    id: "31",
    code: "22",
    name: "Terrains de gisement",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "32",
    code: "23",
    name: "Immobilisations en cours",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "33",
    code: "24",
    name: "Immobilisations financières",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Participations et créances financières",
  },
  {
    id: "34",
    code: "241",
    name: "Titres de participation",
    type: "ASSET",
    parentId: "33",
    level: 2,
    isActive: true,
  },
  {
    id: "35",
    code: "248",
    name: "Autres créances immobilisées",
    type: "ASSET",
    parentId: "33",
    level: 2,
    isActive: true,
  },

  // CLASSE 3 - COMPTES DE STOCKS
  {
    id: "36",
    code: "31",
    name: "Matières premières",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Matières consommées au premier stade de fabrication",
  },
  {
    id: "37",
    code: "32",
    name: "Autres approvisionnements",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "38",
    code: "321",
    name: "Matières consommables",
    type: "ASSET",
    parentId: "37",
    level: 2,
    isActive: true,
  },
  {
    id: "39",
    code: "322",
    name: "Fournitures consommables",
    type: "ASSET",
    parentId: "37",
    level: 2,
    isActive: true,
  },
  {
    id: "40",
    code: "326",
    name: "Emballages",
    type: "ASSET",
    parentId: "37",
    level: 2,
    isActive: true,
  },
  {
    id: "41",
    code: "33",
    name: "En-cours de production de biens",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "42",
    code: "34",
    name: "En-cours de production de services",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "43",
    code: "35",
    name: "Stocks de produits",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "44",
    code: "351",
    name: "Produits intermédiaires",
    type: "ASSET",
    parentId: "43",
    level: 2,
    isActive: true,
  },
  {
    id: "45",
    code: "355",
    name: "Produits finis",
    type: "ASSET",
    parentId: "43",
    level: 2,
    isActive: true,
  },
  {
    id: "46",
    code: "37",
    name: "Stocks de marchandises",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Biens achetés pour être revendus en l'état",
  },
  {
    id: "47",
    code: "38",
    name: "Stocks en cours de route, en consignation ou en dépôt",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "48",
    code: "39",
    name: "Dépréciations des stocks",
    type: "ASSET",
    level: 1,
    isActive: true,
  },

  // CLASSE 4 - COMPTES DE TIERS
  {
    id: "49",
    code: "40",
    name: "Fournisseurs et comptes rattachés",
    type: "LIABILITY",
    level: 1,
    isActive: true,
    description: "Dettes envers les fournisseurs",
  },
  {
    id: "50",
    code: "401",
    name: "Fournisseurs",
    type: "LIABILITY",
    parentId: "49",
    level: 2,
    isActive: true,
  },
  {
    id: "51",
    code: "4011",
    name: "Fournisseurs - Factures non parvenues",
    type: "LIABILITY",
    parentId: "50",
    level: 3,
    isActive: true,
  },
  {
    id: "52",
    code: "408",
    name: "Fournisseurs - Factures non parvenues",
    type: "LIABILITY",
    parentId: "49",
    level: 2,
    isActive: true,
  },
  {
    id: "53",
    code: "409",
    name: "Fournisseurs débiteurs",
    type: "ASSET",
    parentId: "49",
    level: 2,
    isActive: true,
  },
  {
    id: "54",
    code: "41",
    name: "Clients et comptes rattachés",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Créances sur les clients",
  },
  {
    id: "55",
    code: "411",
    name: "Clients",
    type: "ASSET",
    parentId: "54",
    level: 2,
    isActive: true,
  },
  {
    id: "56",
    code: "4111",
    name: "Clients - Factures à établir",
    type: "ASSET",
    parentId: "55",
    level: 3,
    isActive: true,
  },
  {
    id: "57",
    code: "416",
    name: "Clients douteux ou litigieux",
    type: "ASSET",
    parentId: "54",
    level: 2,
    isActive: true,
  },
  {
    id: "58",
    code: "418",
    name: "Clients - Produits non encore facturés",
    type: "ASSET",
    parentId: "54",
    level: 2,
    isActive: true,
  },
  {
    id: "59",
    code: "42",
    name: "Personnel",
    type: "LIABILITY",
    level: 1,
    isActive: true,
    description: "Comptes du personnel",
  },
  {
    id: "60",
    code: "421",
    name: "Personnel - Rémunérations dues",
    type: "LIABILITY",
    parentId: "59",
    level: 2,
    isActive: true,
  },
  {
    id: "61",
    code: "422",
    name: "Comités d'entreprise, d'établissement, ...",
    type: "LIABILITY",
    parentId: "59",
    level: 2,
    isActive: true,
  },
  {
    id: "62",
    code: "43",
    name: "Organismes sociaux",
    type: "LIABILITY",
    level: 1,
    isActive: true,
  },
  {
    id: "63",
    code: "431",
    name: "Sécurité sociale",
    type: "LIABILITY",
    parentId: "62",
    level: 2,
    isActive: true,
  },
  {
    id: "64",
    code: "44",
    name: "État et collectivités publiques",
    type: "LIABILITY",
    level: 1,
    isActive: true,
    description: "Dettes et créances envers l'État",
  },
  {
    id: "65",
    code: "441",
    name: "État - Subventions à recevoir",
    type: "ASSET",
    parentId: "64",
    level: 2,
    isActive: true,
  },
  {
    id: "66",
    code: "442",
    name: "État - Impôts et taxes recouvrables sur tiers",
    type: "ASSET",
    parentId: "64",
    level: 2,
    isActive: true,
  },
  {
    id: "67",
    code: "443",
    name: "État - TVA facturée",
    type: "LIABILITY",
    parentId: "64",
    level: 2,
    isActive: true,
  },
  {
    id: "68",
    code: "444",
    name: "État - TVA due ou crédit de TVA",
    type: "LIABILITY",
    parentId: "64",
    level: 2,
    isActive: true,
  },
  {
    id: "69",
    code: "445",
    name: "État - TVA récupérable",
    type: "ASSET",
    parentId: "64",
    level: 2,
    isActive: true,
  },
  {
    id: "70",
    code: "447",
    name: "État - Autres impôts, taxes et versements assimilés",
    type: "LIABILITY",
    parentId: "64",
    level: 2,
    isActive: true,
  },
  {
    id: "71",
    code: "45",
    name: "Groupe et associés",
    type: "LIABILITY",
    level: 1,
    isActive: true,
  },
  {
    id: "72",
    code: "46",
    name: "Débiteurs divers et créditeurs divers",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "73",
    code: "47",
    name: "Comptes transitoires ou d'attente",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "74",
    code: "48",
    name: "Créances et dettes d'exploitation en monnaies étrangères",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "75",
    code: "49",
    name: "Dépréciations et risques provisionnés",
    type: "ASSET",
    level: 1,
    isActive: true,
  },

  // CLASSE 5 - COMPTES DE TRÉSORERIE
  {
    id: "76",
    code: "50",
    name: "Valeurs mobilières de placement",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "77",
    code: "52",
    name: "Banques, établissements financiers et assimilés",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Comptes bancaires",
  },
  {
    id: "78",
    code: "521",
    name: "Banques locales",
    type: "ASSET",
    parentId: "77",
    level: 2,
    isActive: true,
  },
  {
    id: "79",
    code: "522",
    name: "Banques étrangères",
    type: "ASSET",
    parentId: "77",
    level: 2,
    isActive: true,
  },
  {
    id: "80",
    code: "53",
    name: "Établissements financiers et assimilés",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "81",
    code: "54",
    name: "Instruments de trésorerie",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "82",
    code: "57",
    name: "Caisse",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "Espèces en caisse",
  },
  {
    id: "83",
    code: "571",
    name: "Caisse siège social",
    type: "ASSET",
    parentId: "82",
    level: 2,
    isActive: true,
  },
  {
    id: "84",
    code: "572",
    name: "Caisse succursale (ou usine) A",
    type: "ASSET",
    parentId: "82",
    level: 2,
    isActive: true,
  },
  {
    id: "85",
    code: "58",
    name: "Virements internes",
    type: "ASSET",
    level: 1,
    isActive: true,
  },
  {
    id: "86",
    code: "59",
    name: "Dépréciations et risques provisionnés",
    type: "ASSET",
    level: 1,
    isActive: true,
  },

  // CLASSE 6 - COMPTES DE CHARGES
  {
    id: "87",
    code: "60",
    name: "Achats et variations de stocks",
    type: "EXPENSE",
    level: 1,
    isActive: true,
    description: "Achats de biens et services",
  },
  {
    id: "88",
    code: "601",
    name: "Achats de matières premières et fournitures liées",
    type: "EXPENSE",
    parentId: "87",
    level: 2,
    isActive: true,
  },
  {
    id: "89",
    code: "602",
    name: "Achats de matières consommables",
    type: "EXPENSE",
    parentId: "87",
    level: 2,
    isActive: true,
  },
  {
    id: "90",
    code: "604",
    name: "Achats d'études et prestations de services",
    type: "EXPENSE",
    parentId: "87",
    level: 2,
    isActive: true,
  },
  {
    id: "91",
    code: "605",
    name: "Achats de matériel, équipements et travaux",
    type: "EXPENSE",
    parentId: "87",
    level: 2,
    isActive: true,
  },
  {
    id: "92",
    code: "607",
    name: "Achats de marchandises",
    type: "EXPENSE",
    parentId: "87",
    level: 2,
    isActive: true,
  },
  {
    id: "93",
    code: "61",
    name: "Transports",
    type: "EXPENSE",
    level: 1,
    isActive: true,
    description: "Frais de transport",
  },
  {
    id: "94",
    code: "611",
    name: "Transports sur achats",
    type: "EXPENSE",
    parentId: "93",
    level: 2,
    isActive: true,
  },
  {
    id: "95",
    code: "612",
    name: "Transports sur ventes",
    type: "EXPENSE",
    parentId: "93",
    level: 2,
    isActive: true,
  },
  {
    id: "96",
    code: "613",
    name: "Transports pour le compte de tiers",
    type: "EXPENSE",
    parentId: "93",
    level: 2,
    isActive: true,
  },
  {
    id: "97",
    code: "618",
    name: "Autres frais de transport",
    type: "EXPENSE",
    parentId: "93",
    level: 2,
    isActive: true,
  },
  {
    id: "98",
    code: "62",
    name: "Services extérieurs A",
    type: "EXPENSE",
    level: 1,
    isActive: true,
    description: "Services extérieurs autres que les biens",
  },
  {
    id: "99",
    code: "621",
    name: "Sous-traitance générale",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "100",
    code: "622",
    name: "Locations et charges locatives",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "101",
    code: "623",
    name: "Redevances de crédit-bail",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "102",
    code: "624",
    name: "Entretien, réparations et maintenance",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "103",
    code: "625",
    name: "Primes d'assurances",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "104",
    code: "626",
    name: "Études, recherches et documentation",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "105",
    code: "627",
    name: "Publicité, publications et relations publiques",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "106",
    code: "628",
    name: "Frais de télécommunications",
    type: "EXPENSE",
    parentId: "98",
    level: 2,
    isActive: true,
  },
  {
    id: "107",
    code: "63",
    name: "Services extérieurs B",
    type: "EXPENSE",
    level: 1,
    isActive: true,
    description: "Autres services extérieurs",
  },
  {
    id: "108",
    code: "631",
    name: "Frais bancaires",
    type: "EXPENSE",
    parentId: "107",
    level: 2,
    isActive: true,
  },
  {
    id: "109",
    code: "632",
    name: "Rémunérations d'intermédiaires et de conseils",
    type: "EXPENSE",
    parentId: "107",
    level: 2,
    isActive: true,
  },
  {
    id: "110",
    code: "633",
    name: "Frais de formation du personnel",
    type: "EXPENSE",
    parentId: "107",
    level: 2,
    isActive: true,
  },
  {
    id: "111",
    code: "637",
    name: "Redevances pour brevets, licences, logiciels et droits similaires",
    type: "EXPENSE",
    parentId: "107",
    level: 2,
    isActive: true,
  },
  {
    id: "112",
    code: "64",
    name: "Impôts et taxes",
    type: "EXPENSE",
    level: 1,
    isActive: true,
    description: "Impôts, taxes et versements assimilés",
  },
  {
    id: "113",
    code: "641",
    name: "Impôts et taxes directs",
    type: "EXPENSE",
    parentId: "112",
    level: 2,
    isActive: true,
  },
  {
    id: "114",
    code: "645",
    name: "Impôts et taxes indirects",
    type: "EXPENSE",
    parentId: "112",
    level: 2,
    isActive: true,
  },
  {
    id: "115",
    code: "646",
    name: "Droits d'enregistrement",
    type: "EXPENSE",
    parentId: "112",
    level: 2,
    isActive: true,
  },
  {
    id: "116",
    code: "647",
    name: "Pénalités et amendes fiscales",
    type: "EXPENSE",
    parentId: "112",
    level: 2,
    isActive: true,
  },
  {
    id: "117",
    code: "65",
    name: "Autres charges",
    type: "EXPENSE",
    level: 1,
    isActive: true,
  },
  {
    id: "118",
    code: "66",
    name: "Charges de personnel",
    type: "EXPENSE",
    level: 1,
    isActive: true,
    description: "Rémunérations et charges sociales",
  },
  {
    id: "119",
    code: "661",
    name: "Rémunérations directes versées au personnel national",
    type: "EXPENSE",
    parentId: "118",
    level: 2,
    isActive: true,
  },
  {
    id: "120",
    code: "664",
    name: "Charges sociales sur rémunérations du personnel national",
    type: "EXPENSE",
    parentId: "118",
    level: 2,
    isActive: true,
  },
  {
    id: "121",
    code: "665",
    name: "Charges sociales diverses",
    type: "EXPENSE",
    parentId: "118",
    level: 2,
    isActive: true,
  },
  {
    id: "122",
    code: "667",
    name: "Rémunérations transférées de charges immobilisées",
    type: "EXPENSE",
    parentId: "118",
    level: 2,
    isActive: true,
  },
  {
    id: "123",
    code: "67",
    name: "Frais financiers et charges assimilées",
    type: "EXPENSE",
    level: 1,
    isActive: true,
  },
  {
    id: "124",
    code: "68",
    name: "Dotations aux amortissements",
    type: "EXPENSE",
    level: 1,
    isActive: true,
  },
  {
    id: "125",
    code: "69",
    name: "Dotations aux provisions",
    type: "EXPENSE",
    level: 1,
    isActive: true,
  },

  // CLASSE 7 - COMPTES DE PRODUITS
  {
    id: "126",
    code: "70",
    name: "Ventes",
    type: "REVENUE",
    level: 1,
    isActive: true,
    description: "Chiffre d'affaires",
  },
  {
    id: "127",
    code: "701",
    name: "Ventes de produits finis",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "128",
    code: "702",
    name: "Ventes de produits intermédiaires",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "129",
    code: "703",
    name: "Ventes de produits résiduels",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "130",
    code: "704",
    name: "Travaux",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "131",
    code: "705",
    name: "Études",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "132",
    code: "706",
    name: "Autres prestations de services",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "133",
    code: "707",
    name: "Ventes de marchandises",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "134",
    code: "708",
    name: "Produits des activités annexes",
    type: "REVENUE",
    parentId: "126",
    level: 2,
    isActive: true,
  },
  {
    id: "135",
    code: "72",
    name: "Production immobilisée",
    type: "REVENUE",
    level: 1,
    isActive: true,
  },
  {
    id: "136",
    code: "73",
    name: "Variations des stocks de biens et de services produits",
    type: "REVENUE",
    level: 1,
    isActive: true,
  },
  {
    id: "137",
    code: "74",
    name: "Subventions d'exploitation",
    type: "REVENUE",
    level: 1,
    isActive: true,
  },
  {
    id: "138",
    code: "75",
    name: "Autres produits",
    type: "REVENUE",
    level: 1,
    isActive: true,
    description: "Produits divers",
  },
  {
    id: "139",
    code: "751",
    name: "Redevances pour brevets, licences, marques, droits et valeurs similaires",
    type: "REVENUE",
    parentId: "138",
    level: 2,
    isActive: true,
  },
  {
    id: "140",
    code: "754",
    name: "Produits nets sur cessions d'immobilisations",
    type: "REVENUE",
    parentId: "138",
    level: 2,
    isActive: true,
  },
  {
    id: "141",
    code: "758",
    name: "Produits divers",
    type: "REVENUE",
    parentId: "138",
    level: 2,
    isActive: true,
  },
  {
    id: "142",
    code: "77",
    name: "Revenus financiers et produits assimilés",
    type: "REVENUE",
    level: 1,
    isActive: true,
  },
  {
    id: "143",
    code: "78",
    name: "Transferts de charges",
    type: "REVENUE",
    level: 1,
    isActive: true,
  },
  {
    id: "144",
    code: "79",
    name: "Reprises de provisions",
    type: "REVENUE",
    level: 1,
    isActive: true,
  },

  // CLASSE 8 - COMPTES DE RÉSULTATS
  {
    id: "145",
    code: "80",
    name: "Comptes de résultats",
    type: "EQUITY",
    level: 1,
    isActive: true,
    description: "Comptes de détermination du résultat",
  },
];

const ChartOfAccountsManager: React.FC = () => {
  const { accounts, addAccount, updateAccount, removeAccount, addAccountsBulk } = useAccounts();
  // Seed default OHADA plan on first visit if no accounts exist yet
  useEffect(() => {
    if (!accounts || accounts.length === 0) {
      addAccountsBulk(defaultAccounts as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [selectedClass, setSelectedClass] = useState<string>("ALL");
  const [expandedAccounts, setExpandedAccounts] = useState<Set<string>>(
    new Set(),
  );
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [newAccount, setNewAccount] = useState<Partial<Account>>({
    code: "",
    name: "",
    type: "ASSET",
    level: 1,
    isActive: true,
    description: "",
  });

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "ALL" || account.type === selectedType;
    const matchesClass =
      selectedClass === "ALL" || account.code.charAt(0) === selectedClass;
    return matchesSearch && matchesType && matchesClass;
  });

  // Organiser les comptes par hiérarchie
  const organizeAccountsHierarchy = (accounts: Account[]) => {
    const accountMap = new Map<string, Account & { children: Account[] }>();
    const rootAccounts: (Account & { children: Account[] })[] = [];

    // Créer une map de tous les comptes avec leurs enfants
    accounts.forEach((account) => {
      accountMap.set(account.id, { ...account, children: [] });
    });

    // Organiser la hiérarchie
    accounts.forEach((account) => {
      const accountWithChildren = accountMap.get(account.id)!;
      if (account.parentId && accountMap.has(account.parentId)) {
        accountMap.get(account.parentId)!.children.push(accountWithChildren);
      } else {
        rootAccounts.push(accountWithChildren);
      }
    });

    return rootAccounts.sort((a, b) => a.code.localeCompare(b.code));
  };

  const hierarchicalAccounts = organizeAccountsHierarchy(filteredAccounts);

  const toggleAccountExpansion = (accountId: string) => {
    const newExpanded = new Set(expandedAccounts);
    if (newExpanded.has(accountId)) {
      newExpanded.delete(accountId);
    } else {
      newExpanded.add(accountId);
    }
    setExpandedAccounts(newExpanded);
  };

  const getTypeColor = (type: Account["type"]) => {
    switch (type) {
      case "ASSET":
        return "bg-blue-100 text-blue-800";
      case "LIABILITY":
        return "bg-red-100 text-red-800";
      case "EQUITY":
        return "bg-purple-100 text-purple-800";
      case "REVENUE":
        return "bg-green-100 text-green-800";
      case "EXPENSE":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeLabel = (type: Account["type"]) => {
    switch (type) {
      case "ASSET":
        return "Actif";
      case "LIABILITY":
        return "Passif";
      case "EQUITY":
        return "Capitaux propres";
      case "REVENUE":
        return "Produits";
      case "EXPENSE":
        return "Charges";
      default:
        return type;
    }
  };

  const handleAddAccount = () => {
    if (newAccount.code && newAccount.name && newAccount.type) {
      const account: Omit<Account, 'id'> = {
        code: newAccount.code,
        name: newAccount.name,
        type: newAccount.type as Account["type"],
        level: newAccount.level || 1,
        isActive: newAccount.isActive ?? true,
        description: newAccount.description,
        parentId: newAccount.parentId,
      };
      addAccount(account as any);
      setNewAccount({
        code: "",
        name: "",
        type: "ASSET",
        level: 1,
        isActive: true,
        description: "",
      });
      setIsAddDialogOpen(false);
    }
  };

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    setNewAccount(account);
    setIsAddDialogOpen(true);
  };

  const handleUpdateAccount = () => {
    if (
      editingAccount &&
      newAccount.code &&
      newAccount.name &&
      newAccount.type
    ) {
      updateAccount(editingAccount.id, newAccount as Partial<Account>);
      setEditingAccount(null);
      setNewAccount({
        code: "",
        name: "",
        type: "ASSET",
        level: 1,
        isActive: true,
        description: "",
      });
      setIsAddDialogOpen(false);
    }
  };

  const handleDeleteAccount = (accountId: string) => {
    removeAccount(accountId);
  };

  return (
    <div className="bg-white min-h-screen p-6">
      <Card className="w-full max-w-7xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-6 w-6" />
            Plan Comptable OHADA/SYSCOHADA
          </CardTitle>
          <CardDescription>
            Gestion du plan comptable selon les normes SYSCOHADA révisées 2017
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Rechercher par code ou nom de compte..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Classe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Toutes classes</SelectItem>
                  <SelectItem value="1">
                    Classe 1 - Ressources durables
                  </SelectItem>
                  <SelectItem value="2">Classe 2 - Actif immobilisé</SelectItem>
                  <SelectItem value="3">Classe 3 - Stocks</SelectItem>
                  <SelectItem value="4">Classe 4 - Tiers</SelectItem>
                  <SelectItem value="5">Classe 5 - Trésorerie</SelectItem>
                  <SelectItem value="6">Classe 6 - Charges</SelectItem>
                  <SelectItem value="7">Classe 7 - Produits</SelectItem>
                  <SelectItem value="8">Classe 8 - Résultats</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Type de compte" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les types</SelectItem>
                  <SelectItem value="ASSET">Actif</SelectItem>
                  <SelectItem value="LIABILITY">Passif</SelectItem>
                  <SelectItem value="EQUITY">Capitaux propres</SelectItem>
                  <SelectItem value="REVENUE">Produits</SelectItem>
                  <SelectItem value="EXPENSE">Charges</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setEditingAccount(null);
                    setNewAccount({
                      code: "",
                      name: "",
                      type: "ASSET",
                      level: 1,
                      isActive: true,
                      description: "",
                    });
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau compte
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingAccount ? "Modifier le compte" : "Nouveau compte"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingAccount
                      ? "Modifiez les informations du compte"
                      : "Créez un nouveau compte selon les normes OHADA"}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="code" className="text-right">
                      Code
                    </Label>
                    <Input
                      id="code"
                      value={newAccount.code || ""}
                      onChange={(e) =>
                        setNewAccount({ ...newAccount, code: e.target.value })
                      }
                      className="col-span-3"
                      placeholder="Ex: 411"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Nom
                    </Label>
                    <Input
                      id="name"
                      value={newAccount.name || ""}
                      onChange={(e) =>
                        setNewAccount({ ...newAccount, name: e.target.value })
                      }
                      className="col-span-3"
                      placeholder="Ex: Clients"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">
                      Type
                    </Label>
                    <Select
                      value={newAccount.type}
                      onValueChange={(value) =>
                        setNewAccount({
                          ...newAccount,
                          type: value as Account["type"],
                        })
                      }
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ASSET">Actif</SelectItem>
                        <SelectItem value="LIABILITY">Passif</SelectItem>
                        <SelectItem value="EQUITY">Capitaux propres</SelectItem>
                        <SelectItem value="REVENUE">Produits</SelectItem>
                        <SelectItem value="EXPENSE">Charges</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={newAccount.description || ""}
                      onChange={(e) =>
                        setNewAccount({
                          ...newAccount,
                          description: e.target.value,
                        })
                      }
                      className="col-span-3"
                      placeholder="Description optionnelle"
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={
                      editingAccount ? handleUpdateAccount : handleAddAccount
                    }
                    disabled={!newAccount.code || !newAccount.name}
                  >
                    {editingAccount ? "Mettre à jour" : "Créer"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <Separator className="mb-6" />

          {/* Accounts List */}
          <ScrollArea className="h-[600px]">
            <div className="space-y-1">
              {hierarchicalAccounts.map((account) => (
                <AccountTreeItem
                  key={account.id}
                  account={account}
                  level={0}
                  expandedAccounts={expandedAccounts}
                  onToggleExpansion={toggleAccountExpansion}
                  onEdit={handleEditAccount}
                  onDelete={handleDeleteAccount}
                  getTypeColor={getTypeColor}
                  getTypeLabel={getTypeLabel}
                />
              ))}
            </div>
          </ScrollArea>

          {hierarchicalAccounts.length === 0 && (
            <div className="text-center py-12">
              <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aucun compte trouvé
              </h3>
              <p className="text-gray-500">
                Essayez de modifier vos critères de recherche.
              </p>
            </div>
          )}

          {/* Statistiques du plan comptable */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {accounts.filter((a) => a.type === "ASSET").length}
                </div>
                <div className="text-sm text-gray-500">Comptes d'actif</div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {accounts.filter((a) => a.type === "LIABILITY").length}
                </div>
                <div className="text-sm text-gray-500">Comptes de passif</div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {accounts.filter((a) => a.type === "REVENUE").length}
                </div>
                <div className="text-sm text-gray-500">Comptes de produits</div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {accounts.filter((a) => a.type === "EXPENSE").length}
                </div>
                <div className="text-sm text-gray-500">Comptes de charges</div>
              </div>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Composant pour afficher un compte dans l'arbre hiérarchique
interface AccountTreeItemProps {
  account: Account & { children: Account[] };
  level: number;
  expandedAccounts: Set<string>;
  onToggleExpansion: (accountId: string) => void;
  onEdit: (account: Account) => void;
  onDelete: (accountId: string) => void;
  getTypeColor: (type: Account["type"]) => string;
  getTypeLabel: (type: Account["type"]) => string;
}

const AccountTreeItem: React.FC<AccountTreeItemProps> = ({
  account,
  level,
  expandedAccounts,
  onToggleExpansion,
  onEdit,
  onDelete,
  getTypeColor,
  getTypeLabel,
}) => {
  const isExpanded = expandedAccounts.has(account.id);
  const hasChildren = account.children.length > 0;
  const indentLevel = level * 24;

  return (
    <div>
      <div
        className={`flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors`}
        style={{ marginLeft: `${indentLevel}px` }}
      >
        <div className="flex items-center gap-3 flex-1">
          <div className="flex items-center gap-2">
            {hasChildren ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => onToggleExpansion(account.id)}
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            ) : (
              <div className="w-6" />
            )}
            {hasChildren ? (
              <FolderOpen className="h-4 w-4 text-blue-600" />
            ) : (
              <FileText className="h-4 w-4 text-gray-400" />
            )}
            <code className="font-mono text-sm font-semibold bg-gray-100 px-2 py-1 rounded">
              {account.code}
            </code>
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 text-sm">
              {account.name}
            </h3>
            {account.description && (
              <p className="text-xs text-gray-500 mt-1">
                {account.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`${getTypeColor(account.type)} text-xs`}>
              {getTypeLabel(account.type)}
            </Badge>
            <Badge
              variant={account.isActive ? "default" : "secondary"}
              className="text-xs"
            >
              {account.isActive ? "Actif" : "Inactif"}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => onEdit(account)}
          >
            <Edit className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
            onClick={() => onDelete(account.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      {isExpanded && hasChildren && (
        <div className="mt-1">
          {account.children.map((child) => (
            <AccountTreeItem
              key={child.id}
              account={{ ...child, children: [] }}
              level={level + 1}
              expandedAccounts={expandedAccounts}
              onToggleExpansion={onToggleExpansion}
              onEdit={onEdit}
              onDelete={onDelete}
              getTypeColor={getTypeColor}
              getTypeLabel={getTypeLabel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ChartOfAccountsManager;
