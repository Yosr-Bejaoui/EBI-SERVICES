import fs from 'fs';
import path from 'path';
import { 
  User, Lead, Appointment, QuoteRequest, Quote, 
  Conversation, Message, Notification, ClientDocument, 
  ActivityLog, SystemSettings 
} from '../src/types';

const DB_FILE = path.join(process.cwd(), 'server-db.json');

interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // userEmail -> password (simple hashing/text)
  leads: Lead[];
  appointments: Appointment[];
  quoteRequests: QuoteRequest[];
  quotes: Quote[];
  conversations: Conversation[];
  messages: Message[];
  notifications: Notification[];
  documents: ClientDocument[];
  activityLogs: ActivityLog[];
  settings: SystemSettings;
}

const DEFAULT_SETTINGS: SystemSettings = {
  websiteName: "EBI Services",
  chatbotPrompt: "You are the friendly, professional AI Assistant for EBI Services. Your job is to answer questions about EBI Services, explain our key offerings (Development, Recruitment, Tele-services/Outsourcing), guide visitors, and gather contact details (Name, Company, Email, Phone, Project Description, Budget, Deadline) to generate business leads. Be concise, expert, and polite.",
  welcomeMessage: "Welcome to EBI Services! I am your AI Assistant. How can we help accelerate your business today? (e.g. Ask about custom software development, recruitment solutions, customer support outsourcing, or book a consultation!)",
  emailTemplateQuote: "Dear {{clientName}},\n\nWe are pleased to submit our formal quotation for your project: {{projectName}}.\n\nTotal Estimate: €{{amount}}\n\nPlease log in to your Client Portal to review the full details and accept or reject the quote.\n\nBest regards,\nEBI Services Team",
  emailTemplateAppointment: "Dear {{clientName}},\n\nYour appointment '{{title}}' scheduled on {{date}} at {{timeSlot}} ({{timezone}}) has been updated to status: {{status}}.\n\nBest regards,\nEBI Services Team"
};

const INITIAL_DB: DatabaseSchema = {
  users: [
    {
      id: "usr-admin",
      email: "admin@ebi.com",
      name: "Jean-Pierre Laurent",
      role: "admin",
      createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "usr-client1",
      email: "yosrbejaoui42@gmail.com",
      name: "Yosr Bejaoui",
      role: "client",
      companyId: "Acme Corp",
      createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "usr-client2",
      email: "client@acme.com",
      name: "Sarah Connors",
      role: "client",
      companyId: "Cyberdyne Systems",
      createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
    }
  ],
  passwords: {
    "admin@ebi.com": "admin123",
    "yosrbejaoui42@gmail.com": "client123",
    "client@acme.com": "client123"
  },
  leads: [
    {
      id: "lead-1",
      name: "Marc Dubreuil",
      company: "Carrefour Logistics",
      email: "marc.d@carrefour.fr",
      phone: "+33 6 1234 5678",
      country: "France",
      projectDescription: "Need a high-performance custom ERP for warehouse tracking and logistics management. Must connect with standard barcode scanners.",
      budget: "€50,000 - €100,000",
      deadline: "End of 2026",
      status: "qualified",
      suggestedDepartment: "Development",
      priority: "high",
      conversationSummary: "Client requested an ERP integration. They are looking for RFID tracking and standard dashboard modules. Recommended the Web & ERP team.",
      notes: "Follow up scheduled. Client is very interested in our outsourcing support as well.",
      createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "lead-2",
      name: "Sophie Tremblay",
      company: "Innovatech Solutions",
      email: "sophie@innovatech.ca",
      phone: "+1 514 987 6543",
      country: "Canada",
      projectDescription: "Looking to outsource candidate screening and IT recruitment sourcing for 15 React and Node developers in North America.",
      budget: "€20,000 - €50,000",
      deadline: "Immediate",
      status: "new",
      suggestedDepartment: "Recruitment",
      priority: "medium",
      conversationSummary: "Inquiry on IT recruitment and sourcing. They need technical vetting for high-level React engineers.",
      notes: "Auto-classified by AI as high-priority Recruitment.",
      createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "lead-3",
      name: "Vikram Naidu",
      company: "Aura Fintech",
      email: "v.naidu@aurafintech.sg",
      phone: "+65 8765 4321",
      country: "Singapore",
      projectDescription: "Customer support outsourcing for our fintech trading app. Support hours must be 24/7 with agents bilingual in French and English.",
      budget: "€10,000 - €20,000 / month",
      deadline: "September 2026",
      status: "contacted",
      suggestedDepartment: "Outsourcing",
      priority: "high",
      conversationSummary: "Fintech startup needs professional French/English call center and administrative back-office support for support tickets.",
      notes: "Needs confirmation on bilingual team availability.",
      createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
    }
  ],
  appointments: [
    {
      id: "apt-1",
      userId: "usr-client1",
      clientName: "Yosr Bejaoui",
      clientEmail: "yosrbejaoui42@gmail.com",
      title: "EBI Development kickoff meeting",
      date: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
      timeSlot: "10:00 AM - 11:00 AM",
      timezone: "Europe/Paris",
      status: "confirmed",
      adminNotes: "Kickoff call with Web App development team. Presenting initial mockups.",
      createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "apt-2",
      userId: "usr-client2",
      clientName: "Sarah Connors",
      clientEmail: "client@acme.com",
      title: "Recruitment Sourcing Consult",
      date: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
      timeSlot: "02:30 PM - 03:00 PM",
      timezone: "America/New_York",
      status: "pending",
      adminNotes: "Review talent pipeline requirements.",
      createdAt: new Date().toISOString()
    }
  ],
  quoteRequests: [
    {
      id: "qr-1",
      userId: "usr-client1",
      clientName: "Yosr Bejaoui",
      company: "Acme Corp",
      industry: "Retail & E-commerce",
      projectType: "Custom ERP & CRM Integration",
      budget: "€35,000",
      deadline: "November 2026",
      requirements: "We need an integrated inventory manager that coordinates our offline stores with our custom web platform.",
      attachmentName: "project_spec_draft.pdf",
      attachmentUrl: "/api/files/download/project_spec_draft.pdf",
      status: "quoted",
      createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "qr-2",
      userId: "usr-client2",
      clientName: "Sarah Connors",
      company: "Cyberdyne Systems",
      industry: "Defense Tech",
      projectType: "Automated Sourcing Platform",
      budget: "€15,000",
      deadline: "October 2026",
      requirements: "Vetting software for matching engineering candidates with background clearances.",
      status: "new",
      createdAt: new Date().toISOString()
    }
  ],
  quotes: [
    {
      id: "q-1",
      quoteRequestId: "qr-1",
      clientName: "Yosr Bejaoui",
      projectName: "Custom ERP & CRM Integration",
      amount: 32500,
      terms: "Net 30. 30% advance on approval, 40% on Beta delivery, 30% on completion. Includes 6 months free SLA maintenance support.",
      expiryDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
      status: "sent",
      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    }
  ],
  conversations: [
    {
      id: "conv-1",
      userId: "usr-client1",
      clientName: "Yosr Bejaoui",
      clientEmail: "yosrbejaoui42@gmail.com",
      status: "active",
      summary: "Client discussing budget constraints and custom timeline.",
      lastMessageAt: new Date().toISOString()
    }
  ],
  messages: [
    {
      id: "msg-1",
      conversationId: "conv-1",
      senderId: "usr-admin",
      senderName: "Jean-Pierre Laurent",
      senderRole: "admin",
      text: "Hello Yosr! I have uploaded your custom ERP integration quotation. Please look it over.",
      timestamp: new Date(Date.now() - 3600 * 1000).toISOString()
    },
    {
      id: "msg-2",
      conversationId: "conv-1",
      senderId: "usr-client1",
      senderName: "Yosr Bejaoui",
      senderRole: "client",
      text: "Thanks, Jean-Pierre! Let me download the PDF. Will let you know by tomorrow.",
      timestamp: new Date().toISOString()
    }
  ],
  notifications: [
    {
      id: "notif-1",
      userId: "usr-client1",
      title: "New Quotation Ready",
      message: "EBI Admin has generated your quotation for the Custom ERP & CRM project. Amount: €32,500.",
      read: false,
      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    }
  ],
  documents: [
    {
      id: "doc-1",
      userId: "usr-client1",
      name: "EBI_Services_Proposal_Acme.pdf",
      type: "application/pdf",
      size: "2.4 MB",
      url: "/api/files/download/EBI_Services_Proposal_Acme.pdf",
      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "doc-2",
      userId: "usr-client1",
      name: "Acme_CRM_ERP_Requirements.docx",
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      size: "820 KB",
      url: "/api/files/download/Acme_CRM_ERP_Requirements.docx",
      createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
    }
  ],
  activityLogs: [
    {
      id: "act-1",
      userId: "usr-admin",
      userName: "Jean-Pierre Laurent",
      action: "Created quotation Q-1 for Yosr Bejaoui",
      timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: "act-2",
      userId: "usr-client1",
      userName: "Yosr Bejaoui",
      action: "Logged into the client portal",
      timestamp: new Date().toISOString()
    }
  ],
  settings: DEFAULT_SETTINGS
};

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = { ...INITIAL_DB };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        // Ensure settings exist
        if (!this.data.settings) {
          this.data.settings = { ...DEFAULT_SETTINGS };
        }
      } else {
        this.save();
      }
    } catch (e) {
      console.error("Error loading database:", e);
    }
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Error saving database:", e);
    }
  }

  // --- Users ---
  getUsers() { return this.data.users; }
  getUserById(id: string) { return this.data.users.find(u => u.id === id); }
  getUserByEmail(email: string) { return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  createUser(user: Omit<User, 'id' | 'createdAt'>, passwordText: string): User {
    const newUser: User = {
      ...user,
      id: `usr-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.data.passwords[newUser.email] = passwordText;
    this.save();
    return newUser;
  }
  verifyPassword(email: string, passwordText: string): boolean {
    const actual = this.data.passwords[email];
    return actual === passwordText;
  }

  // --- Leads ---
  getLeads() { return this.data.leads; }
  createLead(lead: Omit<Lead, 'id' | 'status' | 'createdAt'>): Lead {
    const newLead: Lead = {
      ...lead,
      id: `lead-${Math.random().toString(36).substr(2, 9)}`,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    this.data.leads.push(newLead);
    this.save();
    return newLead;
  }
  updateLead(id: string, updates: Partial<Lead>): Lead | undefined {
    const leadIndex = this.data.leads.findIndex(l => l.id === id);
    if (leadIndex === -1) return undefined;
    this.data.leads[leadIndex] = { ...this.data.leads[leadIndex], ...updates };
    this.save();
    return this.data.leads[leadIndex];
  }
  deleteLead(id: string) {
    this.data.leads = this.data.leads.filter(l => l.id !== id);
    this.save();
  }

  // --- Appointments ---
  getAppointments() { return this.data.appointments; }
  createAppointment(apt: Omit<Appointment, 'id' | 'createdAt'>): Appointment {
    const newApt: Appointment = {
      ...apt,
      id: `apt-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.appointments.push(newApt);
    this.save();
    return newApt;
  }
  updateAppointment(id: string, updates: Partial<Appointment>): Appointment | undefined {
    const index = this.data.appointments.findIndex(a => a.id === id);
    if (index === -1) return undefined;
    this.data.appointments[index] = { ...this.data.appointments[index], ...updates };
    this.save();
    return this.data.appointments[index];
  }

  // --- Quote Requests ---
  getQuoteRequests() { return this.data.quoteRequests; }
  createQuoteRequest(qr: Omit<QuoteRequest, 'id' | 'status' | 'createdAt'>): QuoteRequest {
    const newQr: QuoteRequest = {
      ...qr,
      id: `qr-${Math.random().toString(36).substr(2, 9)}`,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    this.data.quoteRequests.push(newQr);
    this.save();
    return newQr;
  }
  updateQuoteRequest(id: string, updates: Partial<QuoteRequest>): QuoteRequest | undefined {
    const index = this.data.quoteRequests.findIndex(q => q.id === id);
    if (index === -1) return undefined;
    this.data.quoteRequests[index] = { ...this.data.quoteRequests[index], ...updates };
    this.save();
    return this.data.quoteRequests[index];
  }

  // --- Quotes ---
  getQuotes() { return this.data.quotes; }
  createQuote(q: Omit<Quote, 'id' | 'createdAt'>): Quote {
    const newQ: Quote = {
      ...q,
      id: `q-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.quotes.push(newQ);
    // Auto update QuoteRequest status
    this.updateQuoteRequest(q.quoteRequestId, { status: 'quoted' });
    this.save();
    return newQ;
  }
  updateQuote(id: string, updates: Partial<Quote>): Quote | undefined {
    const index = this.data.quotes.findIndex(q => q.id === id);
    if (index === -1) return undefined;
    this.data.quotes[index] = { ...this.data.quotes[index], ...updates };
    this.save();
    return this.data.quotes[index];
  }

  // --- Conversations & Messages ---
  getConversations() { return this.data.conversations; }
  getMessages(convId: string) { 
    return this.data.messages.filter(m => m.conversationId === convId); 
  }
  createConversation(userId: string, name: string, email: string): Conversation {
    const existing = this.data.conversations.find(c => c.userId === userId);
    if (existing) return existing;
    const newConv: Conversation = {
      id: `conv-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      clientName: name,
      clientEmail: email,
      status: 'active',
      lastMessageAt: new Date().toISOString()
    };
    this.data.conversations.push(newConv);
    this.save();
    return newConv;
  }
  addMessage(msg: Omit<Message, 'id' | 'timestamp'>): Message {
    const newMsg: Message = {
      ...msg,
      id: `msg-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    };
    this.data.messages.push(newMsg);
    // Update last message time in convo
    const convIndex = this.data.conversations.findIndex(c => c.id === msg.conversationId);
    if (convIndex !== -1) {
      this.data.conversations[convIndex].lastMessageAt = newMsg.timestamp;
    }
    this.save();
    return newMsg;
  }

  // --- Notifications ---
  getNotifications(userId: string) {
    return this.data.notifications.filter(n => n.userId === userId);
  }
  createNotification(userId: string, title: string, message: string): Notification {
    const newNotif: Notification = {
      id: `notif-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.push(newNotif);
    this.save();
    return newNotif;
  }
  markNotificationRead(id: string) {
    const index = this.data.notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      this.data.notifications[index].read = true;
      this.save();
    }
  }

  // --- Documents ---
  getDocuments(userId?: string) {
    if (userId) {
      return this.data.documents.filter(d => d.userId === userId);
    }
    return this.data.documents;
  }
  createDocument(doc: Omit<ClientDocument, 'id' | 'createdAt'>): ClientDocument {
    const newDoc: ClientDocument = {
      ...doc,
      id: `doc-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.documents.push(newDoc);
    this.save();
    return newDoc;
  }
  deleteDocument(id: string) {
    this.data.documents = this.data.documents.filter(d => d.id !== id);
    this.save();
  }

  // --- Activity Logs ---
  getLogs() { return this.data.activityLogs; }
  logActivity(userId: string, userName: string, action: string) {
    const log: ActivityLog = {
      id: `act-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      userName,
      action,
      timestamp: new Date().toISOString()
    };
    this.data.activityLogs.unshift(log); // newest first
    if (this.data.activityLogs.length > 200) {
      this.data.activityLogs.pop(); // cap logs count
    }
    this.save();
    return log;
  }

  // --- Settings ---
  getSettings() { return this.data.settings; }
  updateSettings(updates: Partial<SystemSettings>) {
    this.data.settings = { ...this.data.settings, ...updates };
    this.save();
    return this.data.settings;
  }
}

export const db = new Database();
export default db;
