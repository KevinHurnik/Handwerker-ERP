"use client"
import { createContext, useContext, useState, type ReactNode } from "react"

// Types
export interface Customer {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address: string
  city: string
  projectCount: number
  totalRevenue: number
  notes?: string
}

export interface Employee {
  id: string
  name: string
  email: string
  phone: string
  role: string
  status: "Aktiv" | "Urlaub" | "Krank"
  projectIds: string[]
}

export interface QuotePosition {
  id: string
  description: string
  quantity: number
  unit: string
  unitPrice: number
  total: number
}

export interface Quote {
  id: string
  customerId: string
  customerName: string
  title: string
  status: "Entwurf" | "Versendet" | "Angenommen" | "Abgelehnt"
  positions: QuotePosition[]
  subtotal: number
  tax: number
  total: number
  createdAt: string
  validUntil: string
  version: number
}

export interface InvoicePosition {
  id: string
  description: string
  quantity: number
  unit: string
  unitPrice: number
  total: number
}

export interface Invoice {
  id: string
  quoteId: string
  customerId: string
  customerName: string
  projectId?: string
  type: "Abschlagsrechnung" | "Schlussrechnung" | "Teilrechnung"
  status: "Entwurf" | "Versendet" | "Bezahlt" | "Überfällig"
  positions: InvoicePosition[]
  subtotal: number
  tax: number
  total: number
  paidAmount: number
  createdAt: string
  dueDate: string
}

export interface Project {
  id: string
  name: string
  customerId: string
  customerName: string
  quoteId?: string
  status: "Planung" | "In Arbeit" | "Pausiert" | "Abgeschlossen"
  progress: number
  startDate: string
  endDate: string
  budget: number
  spent: number
  address: string
  team: string[]
  description?: string
  materialRequirements?: MaterialRequirement[]
}

export interface DailyTask {
  id: string
  title: string
  description: string
  projectId: string
  projectName: string
  assignedTo: string
  assignedToName: string
  date: string
  priority: "Hoch" | "Mittel" | "Niedrig"
  status: "Offen" | "In Arbeit" | "Dokumentation ausstehend" | "Erledigt"
  estimatedHours: number
  location: string
  documentation?: {
    type: "photo" | "video" | "audio"
    url: string
    timestamp: string
    note?: string
  }
}

export interface DailyLogEntry {
  id: string
  projectId: string
  projectName: string
  date: string
  weather: "sonnig" | "bewölkt" | "regnerisch" | "schnee"
  temperature: number
  workers: { name: string; hours: number }[]
  activities: string[]
  issues: string[]
  notes: string
  photos: string[]
}

export interface ChecklistItem {
  id: string
  text: string
  required: boolean
  photoRequired: boolean
  checked: boolean
  checkedBy?: string
  checkedAt?: string
  photo?: string
}

export interface Checklist {
  id: string
  projectId: string
  projectName: string
  title: string
  type: "Qualitätskontrolle" | "Sicherheit" | "Abnahme" | "Übergabe"
  status: "Offen" | "In Bearbeitung" | "Abgeschlossen"
  items: ChecklistItem[]
  createdAt: string
  completedAt?: string
}

export interface Supplier {
  id: string
  name: string
  category: string
  contact: string
  phone: string
  email: string
  website: string
  customerNumber: string
  paymentTerms: string
  discount: number
  status: "Aktiv" | "Inaktiv"
}

export interface MaterialRequirement {
  id: string
  projectId: string
  projectName: string
  material: string
  articleNumber: string
  quantity: number
  unit: string
  neededBy: string
  currentStock: number
  toOrder: number
  preferredSupplier: string
  estimatedPrice: number
  selected: boolean
}

export interface PurchaseOrder {
  id: string
  supplierId: string
  supplierName: string
  status: "Entwurf" | "Zur Freigabe" | "Freigegeben" | "Bestellt" | "Teillieferung" | "Geliefert" | "Storniert"
  createdAt: string
  createdBy: string
  approvedBy?: string
  approvedAt?: string
  items: {
    material: string
    articleNumber: string
    quantity: number
    unit: string
    unitPrice: number
    totalPrice: number
    projectId: string
    projectName: string
  }[]
  totalAmount: number
  notes: string
  expectedDelivery: string
}

// Initial Data
const initialCustomers: Customer[] = [
  {
    id: "K-001",
    name: "Thomas Müller",
    company: "Müller Bau GmbH",
    email: "t.mueller@muellerbau.de",
    phone: "+49 171 1234567",
    address: "Hauptstraße 15",
    city: "München",
    projectCount: 5,
    totalRevenue: 125000,
    notes: "Langjähriger Kunde, bevorzugt Terminvereinbarungen per E-Mail",
  },
  {
    id: "K-002",
    name: "Anna Schmidt",
    company: "Schmidt & Co.",
    email: "a.schmidt@schmidt-co.de",
    phone: "+49 172 2345678",
    address: "Industrieweg 8",
    city: "Stuttgart",
    projectCount: 3,
    totalRevenue: 78500,
    notes: "Zahlungsziel beachten - meist pünktlich",
  },
  {
    id: "K-003",
    name: "Peter Weber",
    company: "Weber Immobilien",
    email: "p.weber@weber-immo.de",
    phone: "+49 173 3456789",
    address: "Parkstraße 22",
    city: "Frankfurt",
    projectCount: 8,
    totalRevenue: 245000,
    notes: "Großkunde - regelmäßige Aufträge für Neubauprojekte",
  },
  {
    id: "K-004",
    name: "Maria Hofmann",
    company: "Hofmann Projekt GmbH",
    email: "m.hofmann@hofmann-projekt.de",
    phone: "+49 174 4567890",
    address: "Bahnhofstraße 5",
    city: "Berlin",
    projectCount: 2,
    totalRevenue: 45000,
  },
]

const initialEmployees: Employee[] = [
  {
    id: "MA-001",
    name: "Max Müller",
    email: "m.mueller@handwerkpro.de",
    phone: "+49 171 1111111",
    role: "Bauleiter",
    status: "Aktiv",
    projectIds: ["P-2024-034", "P-2024-032"],
  },
  {
    id: "MA-002",
    name: "Hans Schmidt",
    email: "h.schmidt@handwerkpro.de",
    phone: "+49 172 2222222",
    role: "Monteur",
    status: "Aktiv",
    projectIds: ["P-2024-034", "P-2024-031"],
  },
  {
    id: "MA-003",
    name: "Peter Weber",
    email: "p.weber@handwerkpro.de",
    phone: "+49 173 3333333",
    role: "Elektriker",
    status: "Aktiv",
    projectIds: ["P-2024-033", "P-2024-032"],
  },
  {
    id: "MA-004",
    name: "Klaus Fischer",
    email: "k.fischer@handwerkpro.de",
    phone: "+49 174 4444444",
    role: "Installateur",
    status: "Urlaub",
    projectIds: ["P-2024-033"],
  },
  {
    id: "MA-005",
    name: "Tim Becker",
    email: "t.becker@handwerkpro.de",
    phone: "+49 175 5555555",
    role: "Auszubildender",
    status: "Aktiv",
    projectIds: ["P-2024-034"],
  },
]

const initialProjects: Project[] = [
  {
    id: "P-2024-034",
    name: "Neubau Einfamilienhaus Weber",
    customerId: "K-003",
    customerName: "Weber Immobilien",
    quoteId: "A-2024-087",
    status: "In Arbeit",
    progress: 65,
    startDate: "15.11.2025",
    endDate: "15.02.2026",
    budget: 85000,
    spent: 52000,
    address: "Parkstraße 22, Frankfurt",
    team: ["Max Müller", "Hans Schmidt", "Tim Becker"],
    description: "Komplette Elektroinstallation für Neubau mit Smart-Home-Integration",
  },
  {
    id: "P-2024-033",
    name: "Sanierung Bürogebäude Schmidt",
    customerId: "K-002",
    customerName: "Schmidt & Co.",
    quoteId: "A-2024-088",
    status: "In Arbeit",
    progress: 40,
    startDate: "01.12.2025",
    endDate: "28.02.2026",
    budget: 120000,
    spent: 45000,
    address: "Industrieweg 8, Stuttgart",
    team: ["Peter Weber", "Klaus Fischer"],
    description: "Komplettsanierung der Sanitär- und Elektroinstallation",
  },
  {
    id: "P-2024-032",
    name: "Elektroinstallation Müller",
    customerId: "K-001",
    customerName: "Müller Bau GmbH",
    quoteId: "A-2024-089",
    status: "In Arbeit",
    progress: 85,
    startDate: "10.12.2025",
    endDate: "20.01.2026",
    budget: 25000,
    spent: 21000,
    address: "Hauptstraße 15, München",
    team: ["Max Müller", "Peter Weber"],
    description: "Elektroinstallation für Büroräume",
  },
  {
    id: "P-2024-031",
    name: "Badmodernisierung Hofmann",
    customerId: "K-004",
    customerName: "Hofmann Projekt GmbH",
    status: "Abgeschlossen",
    progress: 100,
    startDate: "01.11.2025",
    endDate: "15.12.2025",
    budget: 18000,
    spent: 17500,
    address: "Bahnhofstraße 5, Berlin",
    team: ["Hans Schmidt", "Peter Weber"],
    description: "Komplette Badmodernisierung mit neuen Sanitärobjekten",
  },
]

const initialQuotes: Quote[] = [
  {
    id: "A-2024-089",
    customerId: "K-001",
    customerName: "Müller Bau GmbH",
    title: "Elektroinstallation Neubau",
    status: "Angenommen",
    positions: [
      { id: "1", description: "Hauptverteilung installieren", quantity: 1, unit: "Stk", unitPrice: 2500, total: 2500 },
      { id: "2", description: "Unterverteilung", quantity: 3, unit: "Stk", unitPrice: 850, total: 2550 },
      { id: "3", description: "Kabelverlegung NYM 5x2,5", quantity: 250, unit: "m", unitPrice: 12, total: 3000 },
    ],
    subtotal: 8050,
    tax: 1529.5,
    total: 9579.5,
    createdAt: "08.01.2026",
    validUntil: "08.02.2026",
    version: 1,
  },
  {
    id: "A-2024-088",
    customerId: "K-002",
    customerName: "Schmidt & Co.",
    title: "Badezimmer Sanierung",
    status: "Angenommen",
    positions: [
      { id: "1", description: "Demontage Sanitärobjekte", quantity: 1, unit: "psch", unitPrice: 450, total: 450 },
      { id: "2", description: "Fliesenarbeiten", quantity: 35, unit: "m²", unitPrice: 85, total: 2975 },
    ],
    subtotal: 3425,
    tax: 650.75,
    total: 4075.75,
    createdAt: "07.01.2026",
    validUntil: "07.02.2026",
    version: 1,
  },
  {
    id: "A-2024-087",
    customerId: "K-003",
    customerName: "Weber Immobilien",
    title: "Komplette Dachsanierung",
    status: "Angenommen",
    positions: [
      { id: "1", description: "Dacheindeckung entfernen", quantity: 180, unit: "m²", unitPrice: 25, total: 4500 },
      { id: "2", description: "Neue Dachpfannen verlegen", quantity: 180, unit: "m²", unitPrice: 65, total: 11700 },
    ],
    subtotal: 16200,
    tax: 3078,
    total: 19278,
    createdAt: "06.01.2026",
    validUntil: "06.02.2026",
    version: 2,
  },
]

const initialInvoices: Invoice[] = [
  {
    id: "R-2024-045",
    quoteId: "A-2024-087",
    customerId: "K-003",
    customerName: "Weber Immobilien",
    projectId: "P-2024-034",
    type: "Abschlagsrechnung",
    status: "Bezahlt",
    positions: [
      { id: "1", description: "1. Abschlag Dachsanierung", quantity: 1, unit: "psch", unitPrice: 8000, total: 8000 },
    ],
    subtotal: 8000,
    tax: 1520,
    total: 9520,
    paidAmount: 9520,
    createdAt: "02.01.2026",
    dueDate: "16.01.2026",
  },
  {
    id: "R-2024-044",
    quoteId: "A-2024-089",
    customerId: "K-001",
    customerName: "Müller Bau GmbH",
    projectId: "P-2024-032",
    type: "Schlussrechnung",
    status: "Versendet",
    positions: [
      {
        id: "1",
        description: "Elektroinstallation komplett",
        quantity: 1,
        unit: "psch",
        unitPrice: 10000,
        total: 10000,
      },
    ],
    subtotal: 10000,
    tax: 1900,
    total: 11900,
    paidAmount: 0,
    createdAt: "30.12.2025",
    dueDate: "13.01.2026",
  },
]

const initialTasks: DailyTask[] = [
  {
    id: "T-001",
    title: "Elektrokabel verlegen - Erdgeschoss",
    description: "NYM-J 5x2.5 verlegen vom Verteiler zu den Steckdosen im Wohnzimmer",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    assignedTo: "MA-001",
    assignedToName: "Max Müller",
    date: "2026-01-08",
    priority: "Hoch",
    status: "In Arbeit",
    estimatedHours: 4,
    location: "Parkstraße 22, Frankfurt - EG",
  },
  {
    id: "T-002",
    title: "Steckdosen setzen - Küche",
    description: "8x Doppelsteckdosen montieren laut Elektroplan",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    assignedTo: "MA-002",
    assignedToName: "Hans Schmidt",
    date: "2026-01-08",
    priority: "Mittel",
    status: "Offen",
    estimatedHours: 2,
    location: "Parkstraße 22, Frankfurt - Küche",
  },
]

const initialSuppliers: Supplier[] = [
  {
    id: "LF-001",
    name: "Elektro Großhandel Schmidt GmbH",
    category: "Elektromaterial",
    contact: "Thomas Schmidt",
    phone: "+49 89 123456",
    email: "bestellung@elektro-schmidt.de",
    website: "www.elektro-schmidt.de",
    customerNumber: "KD-45892",
    paymentTerms: "30 Tage netto",
    discount: 15,
    status: "Aktiv",
  },
  {
    id: "LF-002",
    name: "Sanitär-Profi Weber",
    category: "Sanitärmaterial",
    contact: "Anna Weber",
    phone: "+49 89 234567",
    email: "einkauf@sanitaer-weber.de",
    website: "www.sanitaer-weber.de",
    customerNumber: "KD-78234",
    paymentTerms: "14 Tage 2% Skonto",
    discount: 12,
    status: "Aktiv",
  },
]

const initialMaterialRequirements: MaterialRequirement[] = [
  {
    id: "MB-001",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    material: "NYM-J 3x1,5mm² Kabel",
    articleNumber: "EL-NYM-315",
    quantity: 500,
    unit: "m",
    neededBy: "15.01.2026",
    currentStock: 120,
    toOrder: 380,
    preferredSupplier: "Elektro Großhandel Schmidt GmbH",
    estimatedPrice: 0.85,
    selected: false,
  },
]

const initialPurchaseOrders: PurchaseOrder[] = [
  {
    id: "BE-2026-001",
    supplierId: "LF-001",
    supplierName: "Elektro Großhandel Schmidt GmbH",
    status: "Zur Freigabe",
    createdAt: "06.01.2026",
    createdBy: "Hans Schmidt",
    items: [
      {
        material: "NYM-J 5x2,5mm² Kabel",
        articleNumber: "EL-NYM-525",
        quantity: 200,
        unit: "m",
        unitPrice: 2.45,
        totalPrice: 490,
        projectId: "P-2024-034",
        projectName: "Neubau Einfamilienhaus Weber",
      },
    ],
    totalAmount: 490,
    notes: "Dringend benötigt für Elektroinstallation EG",
    expectedDelivery: "10.01.2026",
  },
]

const initialChecklists: Checklist[] = [
  {
    id: "CL-001",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    title: "Elektroinstallation EG - Qualitätskontrolle",
    type: "Qualitätskontrolle",
    status: "In Bearbeitung",
    items: [
      {
        id: "1",
        text: "Kabelverlegung nach VDE-Norm",
        required: true,
        photoRequired: true,
        checked: true,
        checkedBy: "Max Müller",
        checkedAt: "08.01.2026 10:30",
      },
      { id: "2", text: "Isolationswiderstand geprüft", required: true, photoRequired: false, checked: false },
      { id: "3", text: "Beschriftung der Stromkreise", required: false, photoRequired: false, checked: false },
    ],
    createdAt: "07.01.2026",
  },
]

const initialDailyLogs: DailyLogEntry[] = [
  {
    id: "BT-001",
    projectId: "P-2024-034",
    projectName: "Neubau Einfamilienhaus Weber",
    date: "08.01.2026",
    weather: "bewölkt",
    temperature: 5,
    workers: [
      { name: "Max Müller", hours: 8 },
      { name: "Hans Schmidt", hours: 8 },
    ],
    activities: ["Rohinstallation Elektrik 1. OG abgeschlossen", "Kabelschächte vorbereitet"],
    issues: [],
    notes: "Arbeiten planmäßig fortgesetzt",
    photos: [],
  },
]

// Context
interface AppState {
  customers: Customer[]
  employees: Employee[]
  projects: Project[]
  quotes: Quote[]
  invoices: Invoice[]
  tasks: DailyTask[]
  suppliers: Supplier[]
  materialRequirements: MaterialRequirement[]
  purchaseOrders: PurchaseOrder[]
  checklists: Checklist[]
  dailyLogs: DailyLogEntry[]

  // Actions
  addCustomer: (customer: Omit<Customer, "id" | "projectCount" | "totalRevenue">) => void
  updateCustomer: (id: string, data: Partial<Customer>) => void
  deleteCustomer: (id: string) => void

  addEmployee: (employee: Omit<Employee, "id">) => void
  updateEmployee: (id: string, data: Partial<Employee>) => void
  deleteEmployee: (id: string) => void

  addProject: (project: Omit<Project, "id">) => void
  updateProject: (id: string, data: Partial<Project>) => void
  deleteProject: (id: string) => void
  addProjectExpense: (id: string, amount: number, description: string) => void

  addQuote: (quote: Omit<Quote, "id">) => void
  updateQuote: (id: string, data: Partial<Quote>) => void
  deleteQuote: (id: string) => void
  convertQuoteToProject: (quoteId: string) => void

  addInvoice: (invoice: Omit<Invoice, "id">) => void
  updateInvoice: (id: string, data: Partial<Invoice>) => void
  deleteInvoice: (id: string) => void
  markInvoicePaid: (id: string) => void

  addTask: (task: Omit<DailyTask, "id">) => void
  updateTask: (id: string, data: Partial<DailyTask>) => void
  deleteTask: (id: string) => void

  addSupplier: (supplier: Omit<Supplier, "id">) => void
  updateSupplier: (id: string, data: Partial<Supplier>) => void
  deleteSupplier: (id: string) => void

  updateMaterialRequirement: (id: string, data: Partial<MaterialRequirement>) => void

  addPurchaseOrder: (order: Omit<PurchaseOrder, "id">) => void
  updatePurchaseOrder: (id: string, data: Partial<PurchaseOrder>) => void

  addChecklist: (checklist: Omit<Checklist, "id">) => void
  updateChecklist: (id: string, data: Partial<Checklist>) => void

  addDailyLog: (log: Omit<DailyLogEntry, "id">) => void
  updateDailyLog: (id: string, data: Partial<DailyLogEntry>) => void
  deleteDailyLog: (id: string) => void
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers)
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [quotes, setQuotes] = useState<Quote[]>(initialQuotes)
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)
  const [tasks, setTasks] = useState<DailyTask[]>(initialTasks)
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers)
  const [materialRequirements, setMaterialRequirements] = useState<MaterialRequirement[]>(initialMaterialRequirements)
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(initialPurchaseOrders)
  const [checklists, setChecklists] = useState<Checklist[]>(initialChecklists)
  const [dailyLogs, setDailyLogs] = useState<DailyLogEntry[]>(initialDailyLogs)

  // Customer actions
  const addCustomer = (data: Omit<Customer, "id" | "projectCount" | "totalRevenue">) => {
    const newCustomer: Customer = {
      ...data,
      id: `K-${String(customers.length + 1).padStart(3, "0")}`,
      projectCount: 0,
      totalRevenue: 0,
    }
    setCustomers([...customers, newCustomer])
  }

  const updateCustomer = (id: string, data: Partial<Customer>) => {
    setCustomers(customers.map((c) => (c.id === id ? { ...c, ...data } : c)))
  }

  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter((c) => c.id !== id))
  }

  // Employee actions
  const addEmployee = (data: Omit<Employee, "id">) => {
    const newEmployee: Employee = {
      ...data,
      id: `MA-${String(employees.length + 1).padStart(3, "0")}`,
    }
    setEmployees([...employees, newEmployee])
  }

  const updateEmployee = (id: string, data: Partial<Employee>) => {
    setEmployees(employees.map((e) => (e.id === id ? { ...e, ...data } : e)))
  }

  const deleteEmployee = (id: string) => {
    setEmployees(employees.filter((e) => e.id !== id))
  }

  // Project actions
  const addProject = (data: Omit<Project, "id">) => {
    const newProject: Project = {
      ...data,
      id: `P-2024-${String(35 + projects.length).padStart(3, "0")}`,
    }
    setProjects([newProject, ...projects])
    // Update customer project count
    const customer = customers.find((c) => c.id === data.customerId)
    if (customer) {
      updateCustomer(customer.id, { projectCount: customer.projectCount + 1 })
    }
  }

  const updateProject = (id: string, data: Partial<Project>) => {
    setProjects(projects.map((p) => (p.id === id ? { ...p, ...data } : p)))
  }

  const deleteProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id))
  }

  const addProjectExpense = (id: string, amount: number, description: string) => {
    const project = projects.find((p) => p.id === id)
    if (project) {
      updateProject(id, { spent: project.spent + amount })
    }
  }

  // Quote actions
  const addQuote = (data: Omit<Quote, "id">) => {
    const newQuote: Quote = {
      ...data,
      id: `A-2024-${String(90 + quotes.length).padStart(3, "0")}`,
    }
    setQuotes([newQuote, ...quotes])
  }

  const updateQuote = (id: string, data: Partial<Quote>) => {
    setQuotes(quotes.map((q) => (q.id === id ? { ...q, ...data } : q)))
  }

  const deleteQuote = (id: string) => {
    setQuotes(quotes.filter((q) => q.id !== id))
  }

  const convertQuoteToProject = (quoteId: string) => {
    const quote = quotes.find((q) => q.id === quoteId)
    if (!quote || quote.status !== "Angenommen") return

    const customer = customers.find((c) => c.id === quote.customerId)
    if (!customer) return

    addProject({
      name: quote.title,
      customerId: quote.customerId,
      customerName: quote.customerName,
      quoteId: quote.id,
      status: "Planung",
      progress: 0,
      startDate: new Date().toLocaleDateString("de-DE"),
      endDate: "",
      budget: quote.total,
      spent: 0,
      address: customer.address + ", " + customer.city,
      team: [],
      description: `Projekt basierend auf Angebot ${quote.id}`,
    })
  }

  // Invoice actions
  const addInvoice = (data: Omit<Invoice, "id">) => {
    const newInvoice: Invoice = {
      ...data,
      id: `R-2024-${String(46 + invoices.length).padStart(3, "0")}`,
    }
    setInvoices([newInvoice, ...invoices])
  }

  const updateInvoice = (id: string, data: Partial<Invoice>) => {
    setInvoices(invoices.map((i) => (i.id === id ? { ...i, ...data } : i)))
  }

  const deleteInvoice = (id: string) => {
    setInvoices(invoices.filter((i) => i.id !== id))
  }

  const markInvoicePaid = (id: string) => {
    const invoice = invoices.find((i) => i.id === id)
    if (invoice) {
      updateInvoice(id, { status: "Bezahlt", paidAmount: invoice.total })
      // Update customer revenue
      const customer = customers.find((c) => c.id === invoice.customerId)
      if (customer) {
        updateCustomer(customer.id, { totalRevenue: customer.totalRevenue + invoice.total })
      }
    }
  }

  // Task actions
  const addTask = (data: Omit<DailyTask, "id">) => {
    const newTask: DailyTask = {
      ...data,
      id: `T-${String(tasks.length + 1).padStart(3, "0")}`,
    }
    setTasks([newTask, ...tasks])
  }

  const updateTask = (id: string, data: Partial<DailyTask>) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, ...data } : t)))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id))
  }

  // Supplier actions
  const addSupplier = (data: Omit<Supplier, "id">) => {
    const newSupplier: Supplier = {
      ...data,
      id: `LF-${String(suppliers.length + 1).padStart(3, "0")}`,
    }
    setSuppliers([...suppliers, newSupplier])
  }

  const updateSupplier = (id: string, data: Partial<Supplier>) => {
    setSuppliers(suppliers.map((s) => (s.id === id ? { ...s, ...data } : s)))
  }

  const deleteSupplier = (id: string) => {
    setSuppliers(suppliers.filter((s) => s.id !== id))
  }

  // Material requirement actions
  const updateMaterialRequirement = (id: string, data: Partial<MaterialRequirement>) => {
    setMaterialRequirements(materialRequirements.map((m) => (m.id === id ? { ...m, ...data } : m)))
  }

  // Purchase order actions
  const addPurchaseOrder = (data: Omit<PurchaseOrder, "id">) => {
    const newOrder: PurchaseOrder = {
      ...data,
      id: `BE-2026-${String(2 + purchaseOrders.length).padStart(3, "0")}`,
    }
    setPurchaseOrders([newOrder, ...purchaseOrders])
  }

  const updatePurchaseOrder = (id: string, data: Partial<PurchaseOrder>) => {
    setPurchaseOrders(purchaseOrders.map((o) => (o.id === id ? { ...o, ...data } : o)))
  }

  // Checklist actions
  const addChecklist = (data: Omit<Checklist, "id">) => {
    const newChecklist: Checklist = {
      ...data,
      id: `CL-${String(checklists.length + 1).padStart(3, "0")}`,
    }
    setChecklists([newChecklist, ...checklists])
  }

  const updateChecklist = (id: string, data: Partial<Checklist>) => {
    setChecklists(checklists.map((c) => (c.id === id ? { ...c, ...data } : c)))
  }

  // Daily log actions
  const addDailyLog = (data: Omit<DailyLogEntry, "id">) => {
    const newLog: DailyLogEntry = {
      ...data,
      id: `BT-${String(dailyLogs.length + 1).padStart(3, "0")}`,
    }
    setDailyLogs([newLog, ...dailyLogs])
  }

  const updateDailyLog = (id: string, data: Partial<DailyLogEntry>) => {
    setDailyLogs(dailyLogs.map((l) => (l.id === id ? { ...l, ...data } : l)))
  }

  const deleteDailyLog = (id: string) => {
    setDailyLogs(dailyLogs.filter((l) => l.id !== id))
  }

  const value: AppState = {
    customers,
    employees,
    projects,
    quotes,
    invoices,
    tasks,
    suppliers,
    materialRequirements,
    purchaseOrders,
    checklists,
    dailyLogs,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addProject,
    updateProject,
    deleteProject,
    addProjectExpense,
    addQuote,
    updateQuote,
    deleteQuote,
    convertQuoteToProject,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    markInvoicePaid,
    addTask,
    updateTask,
    deleteTask,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    updateMaterialRequirement,
    addPurchaseOrder,
    updatePurchaseOrder,
    addChecklist,
    updateChecklist,
    addDailyLog,
    updateDailyLog,
    deleteDailyLog,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppState() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useAppState must be used within an AppProvider")
  }
  return context
}

export const useApp = useAppState
