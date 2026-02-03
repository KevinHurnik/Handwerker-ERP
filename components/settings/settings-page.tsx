"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building, User, Bell, Shield, Plus, Edit, Trash2, CheckCircle, Save } from "lucide-react"
import { useApp } from "@/lib/store"

export function SettingsPage() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useApp()

  const [companyData, setCompanyData] = useState({
    name: "Mustermann Handwerk GmbH",
    address: "Musterstraße 123",
    city: "12345 Musterstadt",
    phone: "+49 123 456789",
    email: "info@mustermann-handwerk.de",
    taxId: "DE123456789",
    bankName: "Musterbank",
    iban: "DE89 3704 0044 0532 0130 00",
    bic: "COBADEFFXXX",
  })

  const [notifications, setNotifications] = useState({
    emailQuotes: true,
    emailInvoices: true,
    emailReminders: true,
    pushProjects: true,
    pushTasks: false,
  })

  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)
  const [isEditUserDialogOpen, setIsEditUserDialogOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [userFormData, setUserFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    status: "Aktiv" as "Aktiv" | "Urlaub" | "Krank",
  })
  const [companySaved, setCompanySaved] = useState(false)

  const handleAddUser = () => {
    addEmployee({
      name: userFormData.name,
      email: userFormData.email,
      phone: userFormData.phone,
      role: userFormData.role,
      status: userFormData.status,
      projectIds: [],
    })
    setIsUserDialogOpen(false)
    setUserFormData({ name: "", email: "", phone: "", role: "", status: "Aktiv" })
  }

  const openEditUserDialog = (employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId)
    if (!employee) return
    setSelectedUserId(employeeId)
    setUserFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      status: employee.status,
    })
    setIsEditUserDialogOpen(true)
  }

  const handleEditUser = () => {
    if (!selectedUserId) return
    updateEmployee(selectedUserId, {
      name: userFormData.name,
      email: userFormData.email,
      phone: userFormData.phone,
      role: userFormData.role,
      status: userFormData.status,
    })
    setIsEditUserDialogOpen(false)
    setSelectedUserId(null)
    setUserFormData({ name: "", email: "", phone: "", role: "", status: "Aktiv" })
  }

  const handleDeleteUser = (userId: string) => {
    if (confirm("Möchten Sie diesen Mitarbeiter wirklich löschen?")) {
      deleteEmployee(userId)
    }
  }

  const handleSaveCompany = () => {
    setCompanySaved(true)
    setTimeout(() => setCompanySaved(false), 2000)
  }

  const statusColors = {
    Aktiv: "bg-green-500/20 text-green-500",
    Urlaub: "bg-amber-500/20 text-amber-500",
    Krank: "bg-red-500/20 text-red-500",
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Einstellungen</h1>
        <p className="text-muted-foreground">Verwalten Sie Ihre Unternehmens- und Appeinstellungen</p>
      </div>

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:w-auto lg:grid-cols-4">
          <TabsTrigger value="company" className="gap-2">
            <Building className="h-4 w-4" />
            <span className="hidden sm:inline">Unternehmen</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Mitarbeiter</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Benachrichtigungen</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Sicherheit</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="company">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Unternehmensdaten</CardTitle>
                <CardDescription>Diese Daten erscheinen auf Ihren Angeboten und Rechnungen</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Firmenname</Label>
                    <Input
                      id="companyName"
                      value={companyData.name}
                      onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxId">Steuernummer / USt-IdNr.</Label>
                    <Input
                      id="taxId"
                      value={companyData.taxId}
                      onChange={(e) => setCompanyData({ ...companyData, taxId: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse</Label>
                    <Input
                      id="address"
                      value={companyData.address}
                      onChange={(e) => setCompanyData({ ...companyData, address: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">PLZ / Ort</Label>
                    <Input
                      id="city"
                      value={companyData.city}
                      onChange={(e) => setCompanyData({ ...companyData, city: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon</Label>
                    <Input
                      id="phone"
                      value={companyData.phone}
                      onChange={(e) => setCompanyData({ ...companyData, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-Mail</Label>
                    <Input
                      id="email"
                      type="email"
                      value={companyData.email}
                      onChange={(e) => setCompanyData({ ...companyData, email: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Bankverbindung</CardTitle>
                <CardDescription>Für Rechnungen und Zahlungseingänge</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Bank</Label>
                    <Input
                      id="bankName"
                      value={companyData.bankName}
                      onChange={(e) => setCompanyData({ ...companyData, bankName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="iban">IBAN</Label>
                    <Input
                      id="iban"
                      value={companyData.iban}
                      onChange={(e) => setCompanyData({ ...companyData, iban: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bic">BIC</Label>
                    <Input
                      id="bic"
                      value={companyData.bic}
                      onChange={(e) => setCompanyData({ ...companyData, bic: e.target.value })}
                    />
                  </div>
                </div>
                <Button onClick={handleSaveCompany}>
                  {companySaved ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Gespeichert
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Änderungen speichern
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Mitarbeiter & Rollen</CardTitle>
                  <CardDescription>
                    Verwalten Sie Ihr Team und Zugriffsrechte ({employees.length} Mitarbeiter)
                  </CardDescription>
                </div>
                <Button onClick={() => setIsUserDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Neuer Mitarbeiter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {employees.map((employee) => (
                  <div key={employee.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="font-medium text-primary">
                          {employee.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-sm text-muted-foreground">{employee.email}</p>
                        {employee.phone && <p className="text-xs text-muted-foreground">{employee.phone}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={statusColors[employee.status]}>
                        {employee.status}
                      </Badge>
                      <span className="text-sm px-2 py-1 rounded bg-muted">{employee.role}</span>
                      <Button variant="outline" size="sm" onClick={() => openEditUserDialog(employee.id)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteUser(employee.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Benachrichtigungen</CardTitle>
              <CardDescription>Wählen Sie, worüber Sie informiert werden möchten</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium mb-4">E-Mail Benachrichtigungen</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Angebote</p>
                      <p className="text-sm text-muted-foreground">Bei Statusänderungen von Angeboten</p>
                    </div>
                    <Switch
                      checked={notifications.emailQuotes}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, emailQuotes: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Rechnungen</p>
                      <p className="text-sm text-muted-foreground">Bei Zahlungseingängen</p>
                    </div>
                    <Switch
                      checked={notifications.emailInvoices}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, emailInvoices: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Mahnungen</p>
                      <p className="text-sm text-muted-foreground">Bei überfälligen Rechnungen</p>
                    </div>
                    <Switch
                      checked={notifications.emailReminders}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, emailReminders: checked })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-medium mb-4">Push Benachrichtigungen</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Projektaktualisierungen</p>
                      <p className="text-sm text-muted-foreground">Bei Änderungen an Projekten</p>
                    </div>
                    <Switch
                      checked={notifications.pushProjects}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, pushProjects: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Aufgabenerinnerungen</p>
                      <p className="text-sm text-muted-foreground">Vor fälligen Aufgaben</p>
                    </div>
                    <Switch
                      checked={notifications.pushTasks}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, pushTasks: checked })}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Sicherheit</CardTitle>
              <CardDescription>Schützen Sie Ihre Daten</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">Aktuelles Passwort</Label>
                  <Input id="currentPassword" type="password" className="mt-2" />
                </div>
                <div>
                  <Label htmlFor="newPassword">Neues Passwort</Label>
                  <Input id="newPassword" type="password" className="mt-2" />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Passwort bestätigen</Label>
                  <Input id="confirmPassword" type="password" className="mt-2" />
                </div>
                <Button>Passwort ändern</Button>
              </div>

              <div className="pt-6 border-t">
                <h3 className="font-medium mb-4">Zwei-Faktor-Authentifizierung</h3>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">2FA aktivieren</p>
                    <p className="text-sm text-muted-foreground">Zusätzliche Sicherheit für Ihr Konto</p>
                  </div>
                  <Button variant="outline">Einrichten</Button>
                </div>
              </div>

              <div className="pt-6 border-t">
                <h3 className="font-medium mb-4">Datenexport</h3>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Alle Daten exportieren</p>
                    <p className="text-sm text-muted-foreground">Laden Sie eine Kopie aller Ihrer Daten herunter</p>
                  </div>
                  <Button variant="outline">Exportieren</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add User Dialog */}
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Neuen Mitarbeiter hinzufügen</DialogTitle>
            <DialogDescription>Fügen Sie einen neuen Mitarbeiter zum Team hinzu</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={userFormData.name}
                onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                placeholder="Max Mustermann"
              />
            </div>
            <div className="space-y-2">
              <Label>E-Mail</Label>
              <Input
                type="email"
                value={userFormData.email}
                onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                placeholder="m.mustermann@firma.de"
              />
            </div>
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input
                value={userFormData.phone}
                onChange={(e) => setUserFormData({ ...userFormData, phone: e.target.value })}
                placeholder="+49 171 1234567"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Rolle</Label>
                <Select onValueChange={(v) => setUserFormData({ ...userFormData, role: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Rolle wählen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bauleiter">Bauleiter</SelectItem>
                    <SelectItem value="Monteur">Monteur</SelectItem>
                    <SelectItem value="Elektriker">Elektriker</SelectItem>
                    <SelectItem value="Installateur">Installateur</SelectItem>
                    <SelectItem value="Auszubildender">Auszubildender</SelectItem>
                    <SelectItem value="Büro">Büro</SelectItem>
                    <SelectItem value="Admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={userFormData.status}
                  onValueChange={(v) => setUserFormData({ ...userFormData, status: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktiv">Aktiv</SelectItem>
                    <SelectItem value="Urlaub">Urlaub</SelectItem>
                    <SelectItem value="Krank">Krank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUserDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleAddUser} disabled={!userFormData.name || !userFormData.email || !userFormData.role}>
              Mitarbeiter hinzufügen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditUserDialogOpen} onOpenChange={setIsEditUserDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Mitarbeiter bearbeiten</DialogTitle>
            <DialogDescription>Bearbeiten Sie die Mitarbeiterdaten</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={userFormData.name}
                onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>E-Mail</Label>
              <Input
                type="email"
                value={userFormData.email}
                onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input
                value={userFormData.phone}
                onChange={(e) => setUserFormData({ ...userFormData, phone: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Rolle</Label>
                <Select value={userFormData.role} onValueChange={(v) => setUserFormData({ ...userFormData, role: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bauleiter">Bauleiter</SelectItem>
                    <SelectItem value="Monteur">Monteur</SelectItem>
                    <SelectItem value="Elektriker">Elektriker</SelectItem>
                    <SelectItem value="Installateur">Installateur</SelectItem>
                    <SelectItem value="Auszubildender">Auszubildender</SelectItem>
                    <SelectItem value="Büro">Büro</SelectItem>
                    <SelectItem value="Admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={userFormData.status}
                  onValueChange={(v) => setUserFormData({ ...userFormData, status: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktiv">Aktiv</SelectItem>
                    <SelectItem value="Urlaub">Urlaub</SelectItem>
                    <SelectItem value="Krank">Krank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditUserDialogOpen(false)}>
              Abbrechen
            </Button>
            <Button onClick={handleEditUser}>Speichern</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
