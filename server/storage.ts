import {
  users,
  services,
  userServices,
  orders,
  orderStatusHistory,
  supportTickets,
  ticketMessages,
  trafficStats,
  certificates,
  documents,
  payments,
  type User,
  type UpsertUser,
  type Service,
  type UserService,
  type Order,
  type OrderStatusHistory,
  type SupportTicket,
  type TicketMessage,
  type TrafficStats,
  type Certificate,
  type Document,
  type Payment,
  type InsertPayment,
  type InsertService,
  type InsertUserService,
  type InsertOrder,
  type InsertSupportTicket,
  type InsertTicketMessage,
  type InsertTrafficStats,
  type InsertCertificate,
  type InsertDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | null>;
  updateUserBalance(userId: string, newBalance: string): Promise<void>;
  initializeAdmin(): Promise<void>;
  
  // Service operations
  getServices(): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;
  
  // User service operations
  getUserServices(userId: string): Promise<UserService[]>;
  createUserService(userService: InsertUserService): Promise<UserService>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrdersByUser(userId: string): Promise<Order[]>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  updateOrderStatus(orderId: number, status: string, comment?: string): Promise<void>;
  getOrderStatusHistory(orderId: number): Promise<OrderStatusHistory[]>;
  
  // Support ticket operations
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  getSupportTickets(userId?: string): Promise<SupportTicket[]>;
  getSupportTicket(ticketId: number): Promise<SupportTicket | undefined>;
  addTicketMessage(message: InsertTicketMessage): Promise<TicketMessage>;
  getTicketMessages(ticketId: number): Promise<TicketMessage[]>;
  updateTicketStatus(ticketId: number, status: string): Promise<void>;
  
  // Traffic statistics operations
  addTrafficStats(stats: InsertTrafficStats): Promise<TrafficStats>;
  getTrafficStats(userId: string, startDate?: Date, endDate?: Date): Promise<TrafficStats[]>;
  
  // Certificate operations
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  getCertificates(userId: string): Promise<Certificate[]>;
  
  // Document operations
  createDocument(document: InsertDocument): Promise<Document>;
  getDocuments(userId: string): Promise<Document[]>;
  
  // Analytics for admin
  getAnalytics(): Promise<{
    totalClients: number;
    activeOrders: number;
    revenue: string;
    openTickets: number;
  }>;
  
  // Admin operations
  getAllOrders(): Promise<Order[]>;
  getAllUsers(): Promise<User[]>;
  
  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(paymentId: string): Promise<Payment | undefined>;
  updatePaymentStatus(paymentId: string, status: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUserBalance(userId: string, newBalance: string): Promise<void> {
    console.log('Updating user balance:', { userId, newBalance });
    const [user] = await db
      .update(users)
      .set({ balance: newBalance, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    
    console.log('Updated user:', user);
    
    if (!user) {
      throw new Error("User not found");
    }
  }

  async createUser(userData: any): Promise<User> {
    // Check if user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, userData.email));
    if (existingUser.length > 0) {
      throw new Error("Пользователь с таким email уже существует");
    }

    const userId = Date.now().toString();
    const [user] = await db
      .insert(users)
      .values({
        id: userId,
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        organizationName: userData.organizationName,
        organizationType: userData.organizationType,
        unp: userData.unp,
        address: userData.address,
        contactPerson: userData.contactPerson,
        phone: userData.phone,
      })
      .returning();
    
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (user && user.password === password) {
      return user;
    }
    return null;
  }

  async initializeAdmin(): Promise<void> {
    try {
      const existingAdmin = await db.select().from(users).where(eq(users.email, "admin@admin.by"));
      if (existingAdmin.length === 0) {
        await db.insert(users).values({
          id: "admin",
          email: "admin@admin.by",
          password: "admin",
          firstName: "Admin",
          lastName: "User",
          organizationName: "Деловая сеть",
          organizationType: "ОАО",
        });
        console.log("Admin user initialized");
      }
    } catch (error) {
      console.error("Error initializing admin:", error);
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Check if admin user
    if (userData.email === "admin@admin.com") {
      const [user] = await db
        .insert(users)
        .values({
          ...userData,
          firstName: "Admin",
          lastName: "User"
        })
        .onConflictDoUpdate({
          target: users.id,
          set: {
            ...userData,
            firstName: "Admin",
            lastName: "User",
            updatedAt: new Date(),
          },
        })
        .returning();
      return user;
    }

    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Service operations
  async getServices(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.isActive, true));
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  // User service operations
  async getUserServices(userId: string): Promise<UserService[]> {
    return await db
      .select()
      .from(userServices)
      .where(eq(userServices.userId, userId));
  }

  async createUserService(userService: InsertUserService): Promise<UserService> {
    const [newUserService] = await db
      .insert(userServices)
      .values(userService)
      .returning();
    return newUserService;
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    
    // Add initial status to history
    await db.insert(orderStatusHistory).values({
      orderId: newOrder.id,
      status: order.status || "pending",
      comment: "Order created",
    });
    
    return newOrder;
  }

  async getOrdersByUser(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber));
    return order;
  }

  async updateOrderStatus(orderId: number, status: string, comment?: string): Promise<void> {
    await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, orderId));

    await db.insert(orderStatusHistory).values({
      orderId,
      status,
      comment: comment || `Status changed to ${status}`,
    });
  }

  async getOrderStatusHistory(orderId: number): Promise<OrderStatusHistory[]> {
    return await db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, orderId))
      .orderBy(desc(orderStatusHistory.createdAt));
  }

  // Support ticket operations
  async createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket> {
    const [newTicket] = await db.insert(supportTickets).values(ticket).returning();
    return newTicket;
  }

  async getSupportTickets(userId?: string): Promise<SupportTicket[]> {
    if (userId) {
      return await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.userId, userId))
        .orderBy(desc(supportTickets.createdAt));
    }
    return await db
      .select()
      .from(supportTickets)
      .orderBy(desc(supportTickets.createdAt));
  }

  async getSupportTicket(ticketId: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.id, ticketId));
    return ticket;
  }

  async addTicketMessage(message: InsertTicketMessage): Promise<TicketMessage> {
    console.log('Attempting to save ticket message:', message);
    try {
      const [newMessage] = await db.insert(ticketMessages).values(message).returning();
      console.log('Ticket message saved successfully:', newMessage);
      return newMessage;
    } catch (error) {
      console.error('Error saving ticket message:', error);
      throw error;
    }
  }

  async updateTicketStatus(ticketId: number, status: string): Promise<void> {
    await db.update(supportTickets)
      .set({ status, updatedAt: new Date() })
      .where(eq(supportTickets.id, ticketId));
  }

  async getTicketMessages(ticketId: number): Promise<TicketMessage[]> {
    return await db
      .select()
      .from(ticketMessages)
      .where(eq(ticketMessages.ticketId, ticketId))
      .orderBy(ticketMessages.createdAt);
  }

  // Traffic statistics operations
  async addTrafficStats(stats: InsertTrafficStats): Promise<TrafficStats> {
    const [newStats] = await db.insert(trafficStats).values(stats).returning();
    return newStats;
  }

  async getTrafficStats(userId: string, startDate?: Date, endDate?: Date): Promise<TrafficStats[]> {
    if (startDate && endDate) {
      return await db
        .select()
        .from(trafficStats)
        .where(
          and(
            eq(trafficStats.userId, userId),
            gte(trafficStats.date, startDate),
            lte(trafficStats.date, endDate)
          )
        )
        .orderBy(desc(trafficStats.date));
    }

    return await db
      .select()
      .from(trafficStats)
      .where(eq(trafficStats.userId, userId))
      .orderBy(desc(trafficStats.date));
  }

  // Certificate operations
  async createCertificate(certificate: InsertCertificate): Promise<Certificate> {
    const [newCertificate] = await db
      .insert(certificates)
      .values(certificate)
      .returning();
    return newCertificate;
  }

  async getCertificates(userId: string): Promise<Certificate[]> {
    return await db
      .select()
      .from(certificates)
      .where(eq(certificates.userId, userId))
      .orderBy(desc(certificates.createdAt));
  }

  // Document operations
  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db.insert(documents).values(document).returning();
    return newDocument;
  }

  async getDocuments(userId: string): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.userId, userId))
      .orderBy(desc(documents.createdAt));
  }

  // Analytics for admin
  async getAnalytics(): Promise<{
    totalClients: number;
    activeOrders: number;
    revenue: string;
    openTickets: number;
  }> {
    const [clientCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    const [orderCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(eq(orders.status, "processing"));

    const [revenueResult] = await db
      .select({ sum: sql<string>`coalesce(sum(balance), 0)` })
      .from(users);

    const [ticketCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(supportTickets)
      .where(eq(supportTickets.status, "open"));

    return {
      totalClients: clientCount.count,
      activeOrders: orderCount.count,
      revenue: revenueResult.sum,
      openTickets: ticketCount.count,
    };
  }

  async getAllOrders(): Promise<any[]> {
    // Get regular orders with user email information
    const regularOrders = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        userId: orders.userId,
        serviceName: orders.serviceName,
        totalAmount: orders.totalAmount,
        status: orders.status,
        createdAt: orders.createdAt,
        userEmail: users.email,
        userName: users.firstName
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt));
    
    // Also get certificate orders
    const certificateOrders = await db
      .select({
        id: certificates.id,
        orderNumber: sql<string>`'CERT-' || ${certificates.id}`,
        userId: certificates.userId,
        serviceName: certificates.type,
        totalAmount: sql<string>`'50.00'`,
        status: sql<string>`'completed'`,
        createdAt: certificates.createdAt,
        userEmail: users.email,
        userName: users.firstName
      })
      .from(certificates)
      .leftJoin(users, eq(certificates.userId, users.id))
      .orderBy(desc(certificates.createdAt));
    
    return [...regularOrders, ...certificateOrders];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getAllPayments(): Promise<any[]> {
    // Mock payment data for now
    return [
      {
        id: 1,
        userEmail: "test@example.com",
        amount: 100.00,
        method: "card",
        createdAt: new Date()
      }
    ];
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async getPayment(paymentId: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.paymentId, paymentId));
    return payment;
  }

  async updatePaymentStatus(paymentId: string, status: string): Promise<void> {
    await db.update(payments)
      .set({ 
        status, 
        completedAt: status === 'completed' ? new Date() : null 
      })
      .where(eq(payments.paymentId, paymentId));
  }

  async getUserTicketMessages(userId: string): Promise<any[]> {
    // Get all tickets for this user
    const userTickets = await db.select().from(supportTickets).where(eq(supportTickets.userId, userId));
    const ticketIds = userTickets.map(t => t.id);
    
    if (ticketIds.length === 0) return [];
    
    // Get ALL messages (both user and support) for user's tickets
    const messages = await db.select({
      id: ticketMessages.id,
      message: ticketMessages.message,
      createdAt: ticketMessages.createdAt,
      ticketNumber: supportTickets.ticketNumber,
      senderType: ticketMessages.senderType,
      ticketId: ticketMessages.ticketId
    })
    .from(ticketMessages)
    .innerJoin(supportTickets, eq(ticketMessages.ticketId, supportTickets.id))
    .where(inArray(ticketMessages.ticketId, ticketIds))
    .orderBy(desc(ticketMessages.createdAt));
    
    return messages;
  }
}

export const storage = new DatabaseStorage();
