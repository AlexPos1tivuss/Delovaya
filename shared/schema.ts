import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  organizationName: varchar("organization_name"),
  organizationType: varchar("organization_type"),
  unp: varchar("unp"), // УНП - tax identification number
  phone: varchar("phone"),
  address: text("address"),
  contactPerson: varchar("contact_person"),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Services table
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // internet, telephony, signature, network
  description: text("description"),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User services (subscriptions)
export const userServices = pgTable("user_services", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  status: varchar("status", { length: 50 }).default("active"), // active, suspended, terminated
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }),
  activatedAt: timestamp("activated_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
  userId: varchar("user_id").notNull().references(() => users.id),
  serviceType: varchar("service_type", { length: 50 }).notNull(),
  status: varchar("status", { length: 50 }).default("pending"), // pending, processing, completed, cancelled
  details: jsonb("details"), // Service-specific order details
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  estimatedCompletionDate: timestamp("estimated_completion_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order status history
export const orderStatusHistory = pgTable("order_status_history", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  status: varchar("status", { length: 50 }).notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Support tickets
export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: varchar("ticket_number", { length: 50 }).notNull().unique(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subject: varchar("subject", { length: 255 }).notNull(),
  description: text("description").notNull(),
  priority: varchar("priority", { length: 20 }).default("medium"), // low, medium, high, critical
  status: varchar("status", { length: 20 }).default("open"), // open, in_progress, resolved, closed
  assignedTo: varchar("assigned_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Support ticket messages
export const ticketMessages = pgTable("ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => supportTickets.id),
  senderId: varchar("sender_id").notNull(),
  senderType: varchar("sender_type", { length: 20 }).notNull(), // user, support
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Traffic statistics
export const trafficStats = pgTable("traffic_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  incomingTraffic: decimal("incoming_traffic", { precision: 15, scale: 2 }).default("0.00"), // GB
  outgoingTraffic: decimal("outgoing_traffic", { precision: 15, scale: 2 }).default("0.00"), // GB
  peakSpeed: decimal("peak_speed", { precision: 10, scale: 2 }), // Mbps
  averageSpeed: decimal("average_speed", { precision: 10, scale: 2 }), // Mbps
  createdAt: timestamp("created_at").defaultNow(),
});

// Network certificates/equipment
export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  certificateType: varchar("certificate_type", { length: 50 }).notNull(), // ssl, firewall, network_security
  serialNumber: varchar("serial_number", { length: 100 }).notNull().unique(),
  status: varchar("status", { length: 20 }).default("active"), // active, revoked, expired
  issuedAt: timestamp("issued_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Documents
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // contract, invoice, report, certificate
  summary: text("summary"),
  filePath: varchar("file_path", { length: 500 }),
  status: varchar("status", { length: 20 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  userServices: many(userServices),
  orders: many(orders),
  supportTickets: many(supportTickets),
  trafficStats: many(trafficStats),
  certificates: many(certificates),
  documents: many(documents),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  userServices: many(userServices),
}));

export const userServicesRelations = relations(userServices, ({ one }) => ({
  user: one(users, {
    fields: [userServices.userId],
    references: [users.id],
  }),
  service: one(services, {
    fields: [userServices.serviceId],
    references: [services.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  statusHistory: many(orderStatusHistory),
}));

export const orderStatusHistoryRelations = relations(orderStatusHistory, ({ one }) => ({
  order: one(orders, {
    fields: [orderStatusHistory.orderId],
    references: [orders.id],
  }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one, many }) => ({
  user: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
  messages: many(ticketMessages),
}));

export const ticketMessagesRelations = relations(ticketMessages, ({ one }) => ({
  ticket: one(supportTickets, {
    fields: [ticketMessages.ticketId],
    references: [supportTickets.id],
  }),
}));

export const trafficStatsRelations = relations(trafficStats, ({ one }) => ({
  user: one(users, {
    fields: [trafficStats.userId],
    references: [users.id],
  }),
}));

export const certificatesRelations = relations(certificates, ({ one }) => ({
  user: one(users, {
    fields: [certificates.userId],
    references: [users.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  user: one(users, {
    fields: [documents.userId],
    references: [users.id],
  }),
}));

// Zod schemas
export const upsertUserSchema = createInsertSchema(users);
export const insertServiceSchema = createInsertSchema(services).omit({ id: true, createdAt: true });
export const insertUserServiceSchema = createInsertSchema(userServices).omit({ id: true, createdAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTicketMessageSchema = createInsertSchema(ticketMessages).omit({ id: true, createdAt: true });
export const insertTrafficStatsSchema = createInsertSchema(trafficStats).omit({ id: true, createdAt: true });
export const insertCertificateSchema = createInsertSchema(certificates).omit({ id: true, createdAt: true });
export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true, createdAt: true });

// Types
// Payment tracking for ERIP
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  paymentId: varchar("payment_id").notNull().unique(),
  sessionToken: varchar("session_token").notNull(),
  userId: varchar("user_id"),
  amount: varchar("amount").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true, completedAt: true });

export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type Service = typeof services.$inferSelect;
export type UserService = typeof userServices.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type TicketMessage = typeof ticketMessages.$inferSelect;
export type TrafficStats = typeof trafficStats.$inferSelect;
export type Certificate = typeof certificates.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertUserService = z.infer<typeof insertUserServiceSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type InsertTicketMessage = z.infer<typeof insertTicketMessageSchema>;
export type InsertTrafficStats = z.infer<typeof insertTrafficStatsSchema>;
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
