import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { supportTickets, ticketMessages } from "@shared/schema";
import { eq, desc, inArray } from "drizzle-orm";
import "./types";
import { 
  insertOrderSchema, 
  insertSupportTicketSchema, 
  insertCertificateSchema,
  insertTrafficStatsSchema,
  insertDocumentSchema 
} from "@shared/schema";
import { z } from "zod";

// Simple authentication middleware
function requireAuth(req: any, res: any, next: any) {
  const user = req.session?.user;
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.user = user;
  next();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize admin user
  await storage.initializeAdmin();

  // Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.authenticateUser(email, password);
      
      if (user) {
        req.session.user = user;
        res.json(user);
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = req.body;
      const user = await storage.createUser(userData);
      req.session.user = user;
      res.json(user);
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.get('/api/auth/user', (req, res) => {
    const user = req.session?.user;
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out" });
    });
  });

  // Services routes
  app.get('/api/services', async (req, res) => {
    try {
      const services = await storage.getServices();
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  // User services routes
  app.get('/api/user-services', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const userServices = await storage.getUserServices(userId);
      res.json(userServices);
    } catch (error) {
      console.error("Error fetching user services:", error);
      res.status(500).json({ message: "Failed to fetch user services" });
    }
  });

  // Order routes
  app.post('/api/orders', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Generate order number
      const orderNumber = `DN-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      const orderData = insertOrderSchema.parse({
        ...req.body,
        userId,
        orderNumber,
      });

      const order = await storage.createOrder(orderData);
      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(400).json({ message: "Failed to create order" });
    }
  });

  app.get('/api/orders', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const orders = await storage.getOrdersByUser(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get('/api/orders/:orderNumber', async (req, res) => {
    try {
      const order = await storage.getOrderByNumber(req.params.orderNumber);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      const statusHistory = await storage.getOrderStatusHistory(order.id);
      res.json({ ...order, statusHistory });
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  // Support ticket routes
  app.post('/api/support-tickets', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const ticketNumber = `TK-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      const ticketData = insertSupportTicketSchema.parse({
        ...req.body,
        userId,
        ticketNumber,
      });

      const ticket = await storage.createSupportTicket(ticketData);
      res.json(ticket);
    } catch (error) {
      console.error("Error creating support ticket:", error);
      res.status(400).json({ message: "Failed to create support ticket" });
    }
  });

  app.get('/api/support-tickets', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const tickets = await storage.getSupportTickets(userId);
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching support tickets:", error);
      res.status(500).json({ message: "Failed to fetch support tickets" });
    }
  });

  app.get('/api/support-tickets/:ticketId/messages', requireAuth, async (req, res) => {
    try {
      const ticketId = parseInt(req.params.ticketId);
      const messages = await storage.getTicketMessages(ticketId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching ticket messages:", error);
      res.status(500).json({ message: "Failed to fetch ticket messages" });
    }
  });

  // Traffic statistics routes
  app.get('/api/traffic-stats', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      
      const stats = await storage.getTrafficStats(userId, startDate, endDate);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching traffic stats:", error);
      res.status(500).json({ message: "Failed to fetch traffic stats" });
    }
  });

  // Certificate routes
  app.post('/api/certificates', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const serialNumber = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      const certificateData = insertCertificateSchema.parse({
        ...req.body,
        userId,
        serialNumber,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      });

      const certificate = await storage.createCertificate(certificateData);
      res.json(certificate);
    } catch (error) {
      console.error("Error creating certificate:", error);
      res.status(400).json({ message: "Failed to create certificate" });
    }
  });

  app.get('/api/certificates', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const certificates = await storage.getCertificates(userId);
      res.json(certificates);
    } catch (error) {
      console.error("Error fetching certificates:", error);
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  // Document routes
  app.get('/api/documents', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const documents = await storage.getDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Admin routes
  function requireAdmin(req: any, res: any, next: any) {
    const user = req.session?.user;
    console.log('Admin check - Session user:', user);
    if (!user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (user.email !== 'admin@admin.by' && user.id !== 'admin') {
      console.log('Admin access denied for:', user.email || user.id);
      return res.status(403).json({ message: "Admin access required" });
    }
    req.user = user;
    console.log('Admin access granted to:', user.email || user.id);
    next();
  }

  app.get('/api/admin/analytics', requireAdmin, async (req: any, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get('/api/admin/users', requireAdmin, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/orders', requireAdmin, async (req: any, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get('/api/admin/support-tickets', requireAdmin, async (req: any, res) => {
    try {
      const tickets = await storage.getSupportTickets();
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching admin support tickets:", error);
      res.status(500).json({ message: "Failed to fetch support tickets" });
    }
  });

  app.get('/api/admin/payments', requireAdmin, async (req: any, res) => {
    try {
      const payments = await storage.getAllPayments();
      res.json(payments);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.put('/api/admin/orders/:id/status', requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await storage.updateOrderStatus(parseInt(id), status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  app.post('/api/admin/tickets/:id/respond', requireAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { message } = req.body;
      console.log('Admin responding to ticket:', { ticketId: id, adminId: req.user.id, message });
      
      // Ensure the admin user ID is correctly used
      const adminId = req.session?.user?.id || req.user?.id || 'admin';
      
      const result = await storage.addTicketMessage({
        ticketId: parseInt(id),
        senderId: adminId,
        message,
        senderType: "support"
      });
      
      console.log('Admin response saved:', result);
      
      // Update ticket status to responded
      await storage.updateTicketStatus(parseInt(id), "responded");
      
      res.json({ success: true, message: result });
    } catch (error) {
      console.error("Error responding to ticket:", error);
      res.status(500).json({ message: "Failed to respond to ticket" });
    }
  });

  app.get('/api/support-tickets/messages', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      console.log('Fetching ticket messages for user:', userId);
      
      // Get all tickets for this user
      const userTickets = await storage.getSupportTickets(userId);
      const ticketIds = userTickets.map(t => t.id);
      
      if (ticketIds.length === 0) {
        return res.json([]);
      }
      
      // Get ALL messages for user's tickets including admin responses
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
      
      console.log('Found messages:', messages);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching ticket messages:", error);
      res.status(500).json({ message: "Failed to fetch ticket messages" });
    }
  });

  // Payment routes for ERIP - NO AUTH REQUIRED
  app.post("/api/payments", async (req, res) => {
    try {
      const { paymentId, sessionToken, amount, userId } = req.body;
      
      const payment = await storage.createPayment({
        paymentId,
        sessionToken,
        amount,
        userId: userId || null,
        status: "pending"
      });
      
      res.json(payment);
    } catch (error) {
      console.error("Error creating payment:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.get("/api/payments/:paymentId", async (req, res) => {
    try {
      const paymentId = req.params.paymentId;
      const payment = await storage.getPayment(paymentId);
      
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment:", error);
      res.status(500).json({ message: "Failed to fetch payment" });
    }
  });

  app.patch("/api/payments/:paymentId", async (req, res) => {
    try {
      const paymentId = req.params.paymentId;
      const { status } = req.body;
      
      await storage.updatePaymentStatus(paymentId, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating payment:", error);
      res.status(500).json({ message: "Failed to update payment" });
    }
  });

  // Payment processing endpoint
  app.post('/api/payments/process', requireAuth, async (req: any, res) => {
    try {
      const { amount, cardData } = req.body;
      const userId = req.user.id;

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Get current user balance
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const currentBalance = parseFloat(user.balance || '0');
      const newBalance = currentBalance + amount;

      // Update user balance in database
      await storage.updateUserBalance(userId, newBalance.toString());

      res.json({
        success: true,
        transactionId: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        amount: amount,
        newBalance: newBalance
      });
    } catch (error) {
      console.error("Error processing payment:", error);
      res.status(500).json({ message: "Failed to process payment" });
    }
  });

  // Balance update endpoint
  app.post('/api/update-balance', requireAuth, async (req: any, res) => {
    try {
      const { amount } = req.body;
      const userId = req.session.user.id;
      
      console.log('Updating balance for user:', userId, 'amount:', amount);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const currentBalance = parseFloat(user.balance || '0');
      const newBalance = (currentBalance + amount).toString();
      
      await storage.updateUserBalance(userId, newBalance);
      
      res.json({ success: true, newBalance });
    } catch (error) {
      console.error("Error updating balance:", error);
      res.status(500).json({ message: "Failed to update balance" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
