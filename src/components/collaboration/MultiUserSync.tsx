import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Shield,
  Calculator,
  Lock,
  Unlock,
  Globe,
  Wifi,
  WifiOff,
  Activity,
  Clock,
  MessageSquare,
  Bell,
  Settings,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Zap,
  Database,
  Cloud,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  MoreHorizontal,
  LogOut,
  UserMinus,
  Crown,
  Key,
  FileText,
  Download,
  Upload,
  Share2,
  Link,
  Copy,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Hash,
  Tag,
  Star,
  Heart,
  Bookmark,
  Flag,
  Archive,
  Folder,
  FolderOpen,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useToast } from "@/components/ui/use-toast";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "accountant" | "auditor" | "viewer";
  status: "active" | "inactive" | "pending" | "suspended";
  avatar?: string;
  department: string;
  position: string;
  phone?: string;
  lastLogin?: Date;
  createdAt: Date;
  permissions: Permission[];
  sessions: UserSession[];
  preferences: UserPreferences;
  isOnline: boolean;
  lastActivity?: Date;
  loginCount: number;
  failedLoginAttempts: number;
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  phoneVerified: boolean;
}

interface UserSession {
  id: string;
  userId: string;
  deviceType: "desktop" | "tablet" | "mobile";
  browser: string;
  os: string;
  ipAddress: string;
  location: string;
  startedAt: Date;
  lastActivity: Date;
  isActive: boolean;
  userAgent: string;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
  actions: string[];
  granted: boolean;
}

interface UserPreferences {
  language: "fr" | "en";
  timezone: string;
  dateFormat: string;
  currency: string;
  theme: "light" | "dark" | "auto";
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    inApp: boolean;
  };
  dashboard: {
    layout: "grid" | "list";
    widgets: string[];
    refreshInterval: number;
  };
}

interface SyncActivity {
  id: string;
  type: "data_sync" | "user_action" | "system_event" | "conflict_resolution";
  description: string;
  userId?: string;
  userName?: string;
  timestamp: Date;
  status: "success" | "error" | "warning" | "pending";
  details: any;
  affectedTables: string[];
  conflictResolution?: "auto" | "manual" | "pending";
  syncDuration: number;
  dataSize: number;
}

interface ConflictResolution {
  id: string;
  type: "data_conflict" | "permission_conflict" | "version_conflict";
  description: string;
  affectedUsers: string[];
  conflictData: any;
  resolutionOptions: ResolutionOption[];
  status: "pending" | "resolved" | "escalated";
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  priority: "low" | "medium" | "high" | "critical";
}

interface ResolutionOption {
  id: string;
  label: string;
  description: string;
  action: string;
  impact: string;
  recommended: boolean;
}

interface MultiUserSyncProps {
  users?: User[];
  syncActivities?: SyncActivity[];
  conflicts?: ConflictResolution[];
  onInviteUser?: (email: string, role: string) => void;
  onUpdateUserRole?: (userId: string, role: string) => void;
  onSuspendUser?: (userId: string) => void;
  onDeleteUser?: (userId: string) => void;
  onResolveConflict?: (conflictId: string, resolution: string) => void;
  onForceSync?: () => void;
}

const MultiUserSync = ({
  users = [],
  syncActivities = [],
  conflicts = [],
  onInviteUser,
  onUpdateUserRole,
  onSuspendUser,
  onDeleteUser,
  onResolveConflict,
  onForceSync,
}: MultiUserSyncProps) => {
  const [activeTab, setActiveTab] = useState("users");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [editUserDialogOpen, setEditUserDialogOpen] = useState(false);
  const [conflictDialogOpen, setConflictDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedConflict, setSelectedConflict] = useState<ConflictResolution | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    role: "all",
    status: "all",
    department: "all",
    online: "all",
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  const { toast } = useToast();

  // Mock data for demonstration
  const mockUsers: User[] = users.length > 0 ? users : [
    {
      id: "1",
      name: "Marie Comptable",
      email: "marie.comptable@company.cm",
      role: "accountant",
      status: "active",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=marie",
      department: "Comptabilité",
      position: "Comptable Senior",
      phone: "+237 6XX XX XX XX",
      lastLogin: new Date(2024, 0, 20, 14, 30),
      createdAt: new Date(2023, 8, 15),
      permissions: [
        { id: "1", name: "journal_entries", description: "Gestion des écritures", module: "accounting", actions: ["create", "read", "update"], granted: true },
        { id: "2", name: "reports", description: "Génération de rapports", module: "reports", actions: ["read", "export"], granted: true },
      ],
      sessions: [
        {
          id: "s1",
          userId: "1",
          deviceType: "desktop",
          browser: "Chrome",
          os: "Windows 11",
          ipAddress: "192.168.1.100",
          location: "Douala, Cameroun",
          startedAt: new Date(2024, 0, 20, 8, 0),
          lastActivity: new Date(2024, 0, 20, 14, 30),
          isActive: true,
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      ],
      preferences: {
        language: "fr",
        timezone: "Africa/Douala",
        dateFormat: "dd/MM/yyyy",
        currency: "XAF",
        theme: "light",
        notifications: { email: true, push: true, sms: false, inApp: true },
        dashboard: { layout: "grid", widgets: ["financial_overview", "recent_transactions"], refreshInterval: 300 },
      },
      isOnline: true,
      lastActivity: new Date(2024, 0, 20, 14, 30),
      loginCount: 156,
      failedLoginAttempts: 0,
      twoFactorEnabled: true,
      emailVerified: true,
      phoneVerified: true,
    },
    {
      id: "2",
      name: "Paul Auditeur",
      email: "paul.auditeur@company.cm",
      role: "auditor",
      status: "active",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=paul",
      department: "Audit",
      position: "Auditeur Interne",
      phone: "+237 6XX XX XX XX",
      lastLogin: new Date(2024, 0, 19, 16, 45),
      createdAt: new Date(2023, 9, 20),
      permissions: [
        { id: "3", name: "audit_trail", description: "Piste d'audit", module: "audit", actions: ["read"], granted: true },
        { id: "4", name: "reports", description: "Rapports d'audit", module: "reports", actions: ["read", "export"], granted: true },
      ],
      sessions: [],
      preferences: {
        language: "fr",
        timezone: "Africa/Douala",
        dateFormat: "dd/MM/yyyy",
        currency: "XAF",
        theme: "dark",
        notifications: { email: true, push: false, sms: false, inApp: true },
        dashboard: { layout: "list", widgets: ["audit_summary", "compliance_status"], refreshInterval: 600 },
      },
      isOnline: false,
      lastActivity: new Date(2024, 0, 19, 16, 45),
      loginCount: 89,
      failedLoginAttempts: 0,
      twoFactorEnabled: true,
      emailVerified: true,
      phoneVerified: false,
    },
    {
      id: "3",
      name: "Sophie Directrice",
      email: "sophie.directrice@company.cm",
      role: "admin",
      status: "active",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sophie",
      department: "Direction",
      position: "Directrice Générale",
      phone: "+237 6XX XX XX XX",
      lastLogin: new Date(2024, 0, 20, 10, 15),
      createdAt: new Date(2023, 6, 1),
      permissions: [
        { id: "5", name: "admin", description: "Administration complète", module: "system", actions: ["*"], granted: true },
      ],
      sessions: [
        {
          id: "s2",
          userId: "3",
          deviceType: "mobile",
          browser: "Safari",
          os: "iOS 17",
          ipAddress: "192.168.1.105",
          location: "Yaoundé, Cameroun",
          startedAt: new Date(2024, 0, 20, 10, 15),
          lastActivity: new Date(2024, 0, 20, 12, 30),
          isActive: true,
          userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
        },
      ],
      preferences: {
        language: "fr",
        timezone: "Africa/Douala",
        dateFormat: "dd/MM/yyyy",
        currency: "XAF",
        theme: "auto",
        notifications: { email: true, push: true, sms: true, inApp: true },
        dashboard: { layout: "grid", widgets: ["executive_summary", "kpi_overview"], refreshInterval: 180 },
      },
      isOnline: true,
      lastActivity: new Date(2024, 0, 20, 12, 30),
      loginCount: 234,
      failedLoginAttempts: 0,
      twoFactorEnabled: true,
      emailVerified: true,
      phoneVerified: true,
    },
    {
      id: "4",
      name: "Jean Stagiaire",
      email: "jean.stagiaire@company.cm",
      role: "viewer",
      status: "pending",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jean",
      department: "Comptabilité",
      position: "Stagiaire",
      createdAt: new Date(2024, 0, 18),
      permissions: [
        { id: "6", name: "reports", description: "Consultation des rapports", module: "reports", actions: ["read"], granted: true },
      ],
      sessions: [],
      preferences: {
        language: "fr",
        timezone: "Africa/Douala",
        dateFormat: "dd/MM/yyyy",
        currency: "XAF",
        theme: "light",
        notifications: { email: true, push: false, sms: false, inApp: true },
        dashboard: { layout: "grid", widgets: ["basic_overview"], refreshInterval: 600 },
      },
      isOnline: false,
      loginCount: 0,
      failedLoginAttempts: 0,
      twoFactorEnabled: false,
      emailVerified: false,
      phoneVerified: false,
    },
  ];

  const mockSyncActivities: SyncActivity[] = syncActivities.length > 0 ? syncActivities : [
    {
      id: "1",
      type: "data_sync",
      description: "Synchronisation des écritures comptables",
      userId: "1",
      userName: "Marie Comptable",
      timestamp: new Date(2024, 0, 20, 14, 30),
      status: "success",
      details: { recordsUpdated: 45, recordsCreated: 12 },
      affectedTables: ["journal_entries", "accounts"],
      syncDuration: 2.3,
      dataSize: 1250000,
    },
    {
      id: "2",
      type: "user_action",
      description: "Création d'un nouveau rapport personnalisé",
      userId: "2",
      userName: "Paul Auditeur",
      timestamp: new Date(2024, 0, 20, 13, 15),
      status: "success",
      details: { reportId: "rpt_001", reportName: "Audit Trail Q1" },
      affectedTables: ["reports", "report_permissions"],
      syncDuration: 0.8,
      dataSize: 45000,
    },
    {
      id: "3",
      type: "conflict_resolution",
      description: "Résolution automatique de conflit sur les permissions",
      timestamp: new Date(2024, 0, 20, 12, 45),
      status: "warning",
      details: { conflictType: "permission_override", autoResolved: true },
      affectedTables: ["user_permissions"],
      conflictResolution: "auto",
      syncDuration: 1.2,
      dataSize: 15000,
    },
    {
      id: "4",
      type: "system_event",
      description: "Sauvegarde automatique des données",
      timestamp: new Date(2024, 0, 20, 12, 0),
      status: "success",
      details: { backupSize: "2.5GB", backupLocation: "cloud" },
      affectedTables: ["*"],
      syncDuration: 45.2,
      dataSize: 2500000000,
    },
    {
      id: "5",
      type: "data_sync",
      description: "Échec de synchronisation - Connexion interrompue",
      userId: "1",
      userName: "Marie Comptable",
      timestamp: new Date(2024, 0, 20, 11, 30),
      status: "error",
      details: { error: "Connection timeout", retryCount: 3 },
      affectedTables: ["invoices"],
      syncDuration: 0,
      dataSize: 0,
    },
  ];

  const mockConflicts: ConflictResolution[] = conflicts.length > 0 ? conflicts : [
    {
      id: "1",
      type: "data_conflict",
      description: "Conflit de données sur la facture #INV-2024-001",
      affectedUsers: ["Marie Comptable", "Paul Auditeur"],
      conflictData: {
        field: "amount",
        value1: 125000,
        value2: 127500,
        lastModified1: new Date(2024, 0, 20, 14, 0),
        lastModified2: new Date(2024, 0, 20, 14, 15),
      },
      resolutionOptions: [
        {
          id: "1",
          label: "Conserver la valeur la plus récente",
          description: "Utiliser 127500 XAF (modifié par Paul Auditeur)",
          action: "use_latest",
          impact: "Faible",
          recommended: true,
        },
        {
          id: "2",
          label: "Conserver la valeur originale",
          description: "Utiliser 125000 XAF (modifié par Marie Comptable)",
          action: "use_original",
          impact: "Faible",
          recommended: false,
        },
        {
          id: "3",
          label: "Résolution manuelle",
          description: "Permettre à un administrateur de saisir une nouvelle valeur",
          action: "manual_input",
          impact: "Moyen",
          recommended: false,
        },
      ],
      status: "pending",
      createdAt: new Date(2024, 0, 20, 14, 20),
      priority: "medium",
    },
    {
      id: "2",
      type: "permission_conflict",
      description: "Conflit de permissions sur le module de rapports",
      affectedUsers: ["Jean Stagiaire"],
      conflictData: {
        module: "reports",
        requestedPermission: "export",
        currentPermission: "read",
        requestedBy: "Sophie Directrice",
      },
      resolutionOptions: [
        {
          id: "1",
          label: "Accorder la permission",
          description: "Permettre l'export de rapports pour Jean Stagiaire",
          action: "grant_permission",
          impact: "Faible",
          recommended: true,
        },
        {
          id: "2",
          label: "Refuser la permission",
          description: "Maintenir les permissions actuelles",
          action: "deny_permission",
          impact: "Aucun",
          recommended: false,
        },
      ],
      status: "pending",
      createdAt: new Date(2024, 0, 20, 13, 30),
      priority: "low",
    },
  ];

  // Filter users based on search and filters
  const filteredUsers = mockUsers.filter((user) => {
    const matchesSearch =
      !searchTerm ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = filters.role === "all" || user.role === filters.role;
    const matchesStatus = filters.status === "all" || user.status === filters.status;
    const matchesDepartment = filters.department === "all" || user.department === filters.department;
    const matchesOnline = filters.online === "all" || 
      (filters.online === "online" && user.isOnline) ||
      (filters.online === "offline" && !user.isOnline);

    return matchesSearch && matchesRole && matchesStatus && matchesDepartment && matchesOnline;
  });

  const handleInviteUser = () => {
    toast({
      title: "Invitation envoyée",
      description: "L'invitation a été envoyée par email.",
    });
    setInviteDialogOpen(false);
  };

  const handleForceSync = () => {
    setIsSyncing(true);
    setSyncProgress(0);
    
    // Simulate sync progress
    const interval = setInterval(() => {
      setSyncProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSyncing(false);
          toast({
            title: "Synchronisation terminée",
            description: "Toutes les données ont été synchronisées avec succès.",
          });
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    onForceSync?.();
  };

  const handleDeleteUser = () => {
    if (!selectedUser) return;
    
    onDeleteUser?.(selectedUser.id);
    toast({
      title: "Utilisateur supprimé",
      description: "L'utilisateur a été supprimé du système.",
      variant: "destructive",
    });
    setDeleteDialogOpen(false);
    setSelectedUser(null);
  };

  const handleResolveConflict = (resolution: string) => {
    if (!selectedConflict) return;
    
    onResolveConflict?.(selectedConflict.id, resolution);
    toast({
      title: "Conflit résolu",
      description: "Le conflit a été résolu avec succès.",
    });
    setConflictDialogOpen(false);
    setSelectedConflict(null);
  };

  const getStatusBadge = (status: User["status"]) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Actif
          </Badge>
        );
      case "inactive":
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-300">
            <XCircle className="w-3 h-3 mr-1" />
            Inactif
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Clock className="w-3 h-3 mr-1" />
            En attente
          </Badge>
        );
      case "suspended":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Suspendu
          </Badge>
        );
    }
  };

  const getRoleBadge = (role: User["role"]) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-red-100 text-red-800"><Crown className="w-3 h-3 mr-1" />Admin</Badge>;
      case "manager":
        return <Badge className="bg-purple-100 text-purple-800"><Shield className="w-3 h-3 mr-1" />Manager</Badge>;
      case "accountant":
        return <Badge className="bg-blue-100 text-blue-800"><Calculator className="w-3 h-3 mr-1" />Comptable</Badge>;
      case "auditor":
        return <Badge className="bg-orange-100 text-orange-800"><Eye className="w-3 h-3 mr-1" />Auditeur</Badge>;
      case "viewer":
        return <Badge className="bg-gray-100 text-gray-800"><Eye className="w-3 h-3 mr-1" />Lecteur</Badge>;
    }
  };

  const getSyncStatusBadge = (status: SyncActivity["status"]) => {
    switch (status) {
      case "success":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Succès
          </Badge>
        );
      case "error":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Erreur
          </Badge>
        );
      case "warning":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Attention
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-300">
            <Clock className="w-3 h-3 mr-1" />
            En attente
          </Badge>
        );
    }
  };

  const getConflictPriorityBadge = (priority: ConflictResolution["priority"]) => {
    switch (priority) {
      case "critical":
        return <Badge className="bg-red-100 text-red-800">Critique</Badge>;
      case "high":
        return <Badge className="bg-orange-100 text-orange-800">Élevée</Badge>;
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-800">Moyenne</Badge>;
      case "low":
        return <Badge className="bg-green-100 text-green-800">Faible</Badge>;
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "desktop":
        return <Monitor className="w-4 h-4" />;
      case "laptop":
        return <Laptop className="w-4 h-4" />;
      case "tablet":
        return <Tablet className="w-4 h-4" />;
      case "mobile":
        return <Smartphone className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const resetFilters = () => {
    setFilters({
      role: "all",
      status: "all",
      department: "all",
      online: "all",
    });
    setSearchTerm("");
  };

  // Calculate statistics
  const stats = {
    totalUsers: mockUsers.length,
    activeUsers: mockUsers.filter(u => u.status === "active").length,
    onlineUsers: mockUsers.filter(u => u.isOnline).length,
    pendingUsers: mockUsers.filter(u => u.status === "pending").length,
    totalSessions: mockUsers.reduce((sum, u) => sum + u.sessions.length, 0),
    pendingConflicts: mockConflicts.filter(c => c.status === "pending").length,
  };

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            Synchronisation Multi-Utilisateurs
          </h1>
          <p className="text-gray-600 mt-2">
            Gestion des utilisateurs et synchronisation en temps réel des données comptables
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleForceSync}
            variant="outline"
            className="text-blue-600 border-blue-300 hover:bg-blue-50"
            disabled={isSyncing}
          >
            {isSyncing ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Synchroniser
          </Button>
          <Button
            onClick={() => setInviteDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Inviter un utilisateur
          </Button>
        </div>
      </div>

      {/* Sync Progress */}
      {isSyncing && (
        <Alert>
          <Cloud className="h-4 w-4 animate-pulse" />
          <AlertTitle>Synchronisation en cours...</AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${syncProgress}%` }}
                ></div>
              </div>
              <p className="text-sm">{syncProgress}% terminé</p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Utilisateurs</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalUsers}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Actifs</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.activeUsers}
                </p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">En ligne</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.onlineUsers}
                </p>
              </div>
              <Wifi className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {stats.pendingUsers}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sessions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.totalSessions}
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conflits</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.pendingConflicts}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-auto grid-cols-4">
          <TabsTrigger value="users">
            Utilisateurs ({stats.totalUsers})
          </TabsTrigger>
          <TabsTrigger value="sync">
            Synchronisation
          </TabsTrigger>
          <TabsTrigger value="conflicts">
            Conflits ({stats.pendingConflicts})
          </TabsTrigger>
          <TabsTrigger value="sessions">
            Sessions ({stats.totalSessions})
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Gestion des utilisateurs
                  <Badge variant="secondary">{filteredUsers.length}</Badge>
                </CardTitle>
                <Button
                  onClick={() => setInviteDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Inviter
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Role Filter */}
                <Select value={filters.role} onValueChange={(value) => setFilters(prev => ({ ...prev, role: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    <SelectItem value="admin">Administrateur</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="accountant">Comptable</SelectItem>
                    <SelectItem value="auditor">Auditeur</SelectItem>
                    <SelectItem value="viewer">Lecteur</SelectItem>
                  </SelectContent>
                </Select>

                {/* Status Filter */}
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="active">Actif</SelectItem>
                    <SelectItem value="inactive">Inactif</SelectItem>
                    <SelectItem value="pending">En attente</SelectItem>
                    <SelectItem value="suspended">Suspendu</SelectItem>
                  </SelectContent>
                </Select>

                {/* Department Filter */}
                <Select value={filters.department} onValueChange={(value) => setFilters(prev => ({ ...prev, department: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Département" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les départements</SelectItem>
                    <SelectItem value="Comptabilité">Comptabilité</SelectItem>
                    <SelectItem value="Audit">Audit</SelectItem>
                    <SelectItem value="Direction">Direction</SelectItem>
                  </SelectContent>
                </Select>

                {/* Online Filter */}
                <Select value={filters.online} onValueChange={(value) => setFilters(prev => ({ ...prev, online: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Connexion" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="online">En ligne</SelectItem>
                    <SelectItem value="offline">Hors ligne</SelectItem>
                  </SelectContent>
                </Select>

                {/* Reset Button */}
                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
              </div>

              {/* Users Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Département</TableHead>
                      <TableHead>Dernière connexion</TableHead>
                      <TableHead>Connexions</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Users className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">Aucun utilisateur trouvé</p>
                            <Button variant="outline" onClick={resetFilters}>
                              Réinitialiser les filtres
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user) => (
                        <TableRow key={user.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <img
                                  src={user.avatar}
                                  alt={user.name}
                                  className="w-10 h-10 rounded-full"
                                />
                                {user.isOnline && (
                                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                                )}
                              </div>
                              <div>
                                <div className="font-medium flex items-center gap-2">
                                  {user.name}
                                  {user.twoFactorEnabled && (
                                    <Shield className="w-4 h-4 text-green-600" />
                                  )}
                                </div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                                <div className="text-xs text-gray-400">{user.position}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{getRoleBadge(user.role)}</TableCell>
                          <TableCell>{getStatusBadge(user.status)}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{user.department}</div>
                              {user.phone && (
                                <div className="text-xs text-gray-500">{user.phone}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {user.lastLogin ? (
                                <>
                                  <div>{format(user.lastLogin, "dd/MM/yyyy")}</div>
                                  <div className="text-xs text-gray-500">
                                    {format(user.lastLogin, "HH:mm")}
                                  </div>
                                </>
                              ) : (
                                <span className="text-gray-400">Jamais connecté</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm space-y-1">
                              <div className="flex items-center gap-1">
                                <Activity className="w-3 h-3 text-gray-400" />
                                <span>{user.loginCount} connexions</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {user.isOnline ? (
                                  <Wifi className="w-3 h-3 text-green-600" />
                                ) : (
                                  <WifiOff className="w-3 h-3 text-gray-400" />
                                )}
                                <span className="text-xs">
                                  {user.isOnline ? "En ligne" : "Hors ligne"}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-blue-600 border-blue-300 hover:bg-blue-50"
                                onClick={() => {
                                  setSelectedUser(user);
                                  setEditUserDialogOpen(true);
                                }}
                                title="Modifier"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              {user.status === "active" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-orange-600 border-orange-300 hover:bg-orange-50"
                                  onClick={() => onSuspendUser?.(user.id)}
                                  title="Suspendre"
                                >
                                  <UserX className="h-3 w-3" />
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-green-600 border-green-300 hover:bg-green-50"
                                  title="Activer"
                                >
                                  <UserCheck className="h-3 w-3" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => {
                                  setSelectedUser(user);
                                  setDeleteDialogOpen(true);
                                }}
                                title="Supprimer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sync Tab */}
        <TabsContent value="sync">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Cloud className="h-5 w-5" />
                  Activité de synchronisation
                </CardTitle>
                <Button
                  onClick={handleForceSync}
                  disabled={isSyncing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isSyncing ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Synchroniser maintenant
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockSyncActivities.map((activity) => (
                  <Card key={activity.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{activity.description}</h4>
                            {getSyncStatusBadge(activity.status)}
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <strong>Utilisateur:</strong> {activity.userName || "Système"}
                            </div>
                            <div>
                              <strong>Durée:</strong> {activity.syncDuration.toFixed(1)}s
                            </div>
                            <div>
                              <strong>Tables affectées:</strong> {activity.affectedTables.join(", ")}
                            </div>
                            <div>
                              <strong>Taille:</strong> {formatFileSize(activity.dataSize)}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDistanceToNow(activity.timestamp, { addSuffix: true, locale: fr })}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {format(activity.timestamp, "dd/MM/yyyy HH:mm")}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Conflicts Tab */}
        <TabsContent value="conflicts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                Résolution des conflits
                <Badge variant="secondary">{mockConflicts.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockConflicts.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <p className="text-gray-500">Aucun conflit en attente</p>
                  </div>
                ) : (
                  mockConflicts.map((conflict) => (
                    <Card key={conflict.id} className="border-l-4 border-l-red-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold">{conflict.description}</h4>
                              {getConflictPriorityBadge(conflict.priority)}
                            </div>
                            <div className="text-sm">
                              <strong>Utilisateurs affectés:</strong> {conflict.affectedUsers.join(", ")}
                            </div>
                            <div className="text-xs text-gray-500">
                              Créé {formatDistanceToNow(conflict.createdAt, { addSuffix: true, locale: fr })}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedConflict(conflict);
                                setConflictDialogOpen(true);
                              }}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              Résoudre
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Sessions actives
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockUsers.filter(u => u.sessions.length > 0).map((user) => (
                  <div key={user.id}>
                    <h4 className="font-semibold mb-2">{user.name}</h4>
                    {user.sessions.map((session) => (
                      <Card key={session.id} className="mb-2">
                        <CardContent className="p-3">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              {getDeviceIcon(session.deviceType)}
                              <div>
                                <div className="text-sm font-medium">
                                  {session.browser} sur {session.os}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {session.location} • {session.ipAddress}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm">
                                {format(session.lastActivity, "dd/MM/yyyy HH:mm")}
                              </div>
                              <div className="text-xs text-gray-500">
                                Démarré {formatDistanceToNow(session.startedAt, { addSuffix: true, locale: fr })}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invite User Dialog */}
      <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-blue-600" />
              Inviter un utilisateur
            </DialogTitle>
            <DialogDescription>
              Envoyez une invitation par email pour rejoindre le système comptable.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Adresse email</Label>
              <Input type="email" placeholder="utilisateur@company.cm" />
            </div>
            <div className="space-y-2">
              <Label>Rôle</Label>
              <Select defaultValue="viewer">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrateur</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="accountant">Comptable</SelectItem>
                  <SelectItem value="auditor">Auditeur</SelectItem>
                  <SelectItem value="viewer">Lecteur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Département</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un département" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="comptabilite">Comptabilité</SelectItem>
                  <SelectItem value="audit">Audit</SelectItem>
                  <SelectItem value="direction">Direction</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Message personnalisé (optionnel)</Label>
              <Textarea placeholder="Message d'invitation..." rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleInviteUser} className="bg-blue-600 hover:bg-blue-700">
              Envoyer l'invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Conflict Resolution Dialog */}
      <Dialog open={conflictDialogOpen} onOpenChange={setConflictDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Résoudre le conflit
            </DialogTitle>
            <DialogDescription>
              Choisissez la meilleure option pour résoudre ce conflit de données.
            </DialogDescription>
          </DialogHeader>
          {selectedConflict && (
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-lg">
                <h4 className="font-semibold text-red-800">{selectedConflict.description}</h4>
                <p className="text-sm text-red-700 mt-1">
                  Utilisateurs affectés: {selectedConflict.affectedUsers.join(", ")}
                </p>
                <div className="mt-2">
                  {getConflictPriorityBadge(selectedConflict.priority)}
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold">Options de résolution:</h4>
                {selectedConflict.resolutionOptions.map((option) => (
                  <Card key={option.id} className={`cursor-pointer hover:bg-gray-50 ${option.recommended ? 'border-blue-500 bg-blue-50' : ''}`}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h5 className="font-medium">{option.label}</h5>
                            {option.recommended && (
                              <Badge className="bg-blue-100 text-blue-800">Recommandé</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{option.description}</p>
                          <p className="text-xs text-gray-500">Impact: {option.impact}</p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleResolveConflict(option.action)}
                          className={option.recommended ? "bg-blue-600 hover:bg-blue-700" : ""}
                          variant={option.recommended ? "default" : "outline"}
                        >
                          Appliquer
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConflictDialogOpen(false)}>
              Annuler
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              Supprimer l'utilisateur
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible et supprimera toutes ses données et permissions.
              {selectedUser && (
                <div className="mt-2 p-2 bg-gray-50 rounded">
                  <strong>{selectedUser.name}</strong>
                  <br />
                  <span className="text-sm text-gray-600">{selectedUser.email}</span>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer définitivement
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MultiUserSync;