/**
 * PayHere Payment Service
 * Handles PayHere JavaScript SDK integration following PayHere documentation
 */

import { api } from './api';

// Type definitions for PayHere SDK
declare global {
  interface Window {
    payhere: {
      startPayment: (payment: PaymentObject) => void;
      onCompleted: (orderId: string) => void;
      onDismissed: () => void;
      onError: (error: string) => void;
    };
  }
}

// PayHere payment object structure following JavaScript SDK documentation
interface PaymentObject {
  sandbox: boolean;
  merchant_id: string;
  return_url?: string; // Should be undefined for JavaScript SDK
  cancel_url?: string; // Should be undefined for JavaScript SDK
  notify_url: string;
  order_id: string;
  items: string;
  amount: string;
  currency: string;
  hash: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  delivery_address?: string;
  delivery_city?: string;
  delivery_country?: string;
  custom_1?: string;
  custom_2?: string;
  // Recurring payment fields
  recurrence?: string;
  duration?: string;
}

// Payment result types
export interface PaymentResult {
  success: boolean;
  orderId?: string;
  error?: string;
  dismissed?: boolean;
}

// Customer data interface
export interface CustomerData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  delivery_address?: string;
  delivery_city?: string;
  delivery_country?: string;
}

// Subscription creation request
export interface SubscriptionRequest {
  plan_type: 'standard' | 'pro';
  customer: CustomerData;
  custom_1?: string;
  custom_2?: string;
}

// Payment hash response from backend
export interface PaymentHashResponse {
  hash: string;
  merchant_id: string;
  order_id: string;
  amount: string;
  currency: string;
  recurrence?: string;
  duration?: string;
  checkout_url: string;
  notify_url: string;
  return_url: string;
  cancel_url: string;
}

// Subscription status response
export interface SubscriptionResponse {
  subscription_id?: string;
  order_id: string;
  plan_type: string;
  amount: number;
  currency: string;
  recurrence: string;
  status: string;
  next_payment_date?: string;
  installments_paid: number;
  total_amount_paid: number;
  active: boolean;
  created_date: string;
}

class PayHereService {
  private static sdkLoadPromise: Promise<void> | null = null;

  private static isSDKLoaded(): boolean {
    return typeof window !== 'undefined' && !!window.payhere;
  }

  /**
   * Dynamically load PayHere SDK only when needed
   */
  private static loadSDK(): Promise<void> {
    // Return existing promise if already loading
    if (this.sdkLoadPromise) {
      return this.sdkLoadPromise;
    }

    // Return immediately if already loaded
    if (this.isSDKLoaded()) {
      return Promise.resolve();
    }

    // Create new loading promise
    this.sdkLoadPromise = new Promise((resolve, reject) => {
      try {
        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = 'https://www.payhere.lk/lib/payhere.js';
        script.async = true;
        
        script.onload = () => {
          console.log('PayHere SDK loaded successfully');
          resolve();
        };
        
        script.onerror = () => {
          console.error('Failed to load PayHere SDK');
          this.sdkLoadPromise = null; // Reset so it can be retried
          reject(new Error('Failed to load PayHere SDK'));
        };
        
        document.head.appendChild(script);
      } catch (error) {
        this.sdkLoadPromise = null;
        reject(error);
      }
    });

    return this.sdkLoadPromise;
  }

  /**
   * Initialize PayHere SDK event handlers
   */
  private static setupEventHandlers(
    onSuccess: (orderId: string) => void,
    onError: (error: string) => void,
    onDismissed: () => void
  ): void {
    if (!this.isSDKLoaded()) {
      throw new Error('PayHere SDK not loaded');
    }

    // Payment completed (success or failure)
    window.payhere.onCompleted = (orderId: string) => {
      console.log('Payment completed for order:', orderId);
      onSuccess(orderId);
    };

    // Payment popup dismissed
    window.payhere.onDismissed = () => {
      console.log('Payment dismissed by user');
      onDismissed();
    };

    // Error occurred
    window.payhere.onError = (error: string) => {
      console.error('PayHere error:', error);
      onError(error);
    };
  }

  /**
   * Create subscription and get payment hash from backend
   */
  static async createSubscription(
    request: SubscriptionRequest,
    token: string
  ): Promise<PaymentHashResponse> {
    try {
      const response = await api.post('/payments/subscription/create', request, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      const errorMessage = error.response?.data?.detail || 'Failed to create subscription';
      throw new Error(errorMessage);
    }
  }

  /**
   * Get current subscription status
   */
  static async getSubscriptionStatus(
    token: string,
    planType?: string
  ): Promise<SubscriptionResponse | null> {
    try {
      const params = planType ? { plan_type: planType } : {};
      
      const response = await api.get('/payments/subscription/status', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        params,
      });

      return response.data;
    } catch (error: any) {
      console.error('Error getting subscription status:', error);
      if (error.response?.status === 404) return null;
      throw new Error('Failed to get subscription status');
    }
  }

  /**
   * Verify payment status after checkout with retry logic
   */
  static async verifyPaymentStatus(orderId: string, token: string, maxRetries: number = 3): Promise<boolean> {
    try {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        console.log(`Verifying payment status (attempt ${attempt}/${maxRetries})...`);
        
        const response = await api.get(`/payments/verify-payment/${orderId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        console.log('Verification response:', response.data);

        // If payment was successful, return immediately
        if (response.data.success === true) {
          return true;
        }

        // If payment explicitly failed (not just pending), return immediately
        if (response.data.payment_status === '-2' || response.data.payment_status === '-1') {
          console.log('Payment failed or cancelled:', response.data.payment_message);
          return false;
        }

        // If payment is pending or not found yet, wait and retry
        if (attempt < maxRetries) {
          console.log(`Payment not verified yet, waiting before retry...`);
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds between retries
        }
      }

      // After all retries, payment was not verified
      console.log('Payment verification timed out after all retries');
      return false;
    } catch (error: any) {
      console.error('Error verifying payment status:', error);
      return false;
    }
  }

  /**
   * Start PayHere payment process
   */
  static async startPayment(
    request: SubscriptionRequest,
    customerData: CustomerData,
    token: string
  ): Promise<PaymentResult> {
    return new Promise(async (resolve) => {
      try {
        // Step 1: Load PayHere SDK if not already loaded
        console.log('Loading PayHere SDK...');
        try {
          await this.loadSDK();
        } catch (error) {
          resolve({
            success: false,
            error: 'Failed to load PayHere SDK. Please check your internet connection and try again.',
          });
          return;
        }

        // Step 2: Create subscription and get payment hash from backend
        console.log('Creating subscription...');
        const paymentData = await this.createSubscription(request, token);
        
        console.log('Subscription created, starting payment...', paymentData);

        // Step 3: Setup event handlers
        this.setupEventHandlers(
          async (orderId: string) => {
            console.log('Payment popup completed for order ID:', orderId);
            
            // IMPORTANT: onCompleted fires for both success AND failure
            // We must verify the actual payment status on the backend
            
            // In sandbox mode, simulate the webhook call since PayHere doesn't call it
            try {
              console.log('Simulating webhook for sandbox mode...');
              await api.post(`/payments/simulate-success/${orderId}`, {}, {
                headers: {
                  'Authorization': `Bearer ${token}`,
                },
              });
              console.log('Webhook simulation completed');
            } catch (error) {
              console.error('Error simulating webhook:', error);
            }
            
            // Wait a moment for backend to process the payment
            console.log('Waiting for backend to process payment...');
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Verify the payment status from backend (with retries)
            console.log('Verifying payment status...');
            const isVerified = await this.verifyPaymentStatus(orderId, token);
            
            if (isVerified) {
              console.log('Payment verified successfully');
              resolve({
                success: true,
                orderId,
              });
            } else {
              console.log('Payment verification failed');
              resolve({
                success: false,
                error: 'Payment was not successful. Please try again or contact support if you were charged.',
              });
            }
          },
          (error: string) => {
            resolve({
              success: false,
              error,
            });
          },
          () => {
            resolve({
              success: false,
              dismissed: true,
            });
          }
        );

        // Step 3: Create payment object following PayHere JavaScript SDK documentation
        const payment: PaymentObject = {
          sandbox: true, // Change to false for production
          merchant_id: paymentData.merchant_id,
          return_url: undefined, // Important: undefined for JavaScript SDK
          cancel_url: undefined, // Important: undefined for JavaScript SDK
          notify_url: paymentData.notify_url,
          order_id: paymentData.order_id,
          items: `InfluesCO ${request.plan_type.charAt(0).toUpperCase() + request.plan_type.slice(1)} Plan`,
          amount: paymentData.amount,
          currency: paymentData.currency,
          hash: paymentData.hash,
          first_name: customerData.first_name,
          last_name: customerData.last_name,
          email: customerData.email,
          phone: customerData.phone,
          address: customerData.address,
          city: customerData.city,
          country: customerData.country,
          delivery_address: customerData.delivery_address,
          delivery_city: customerData.delivery_city,
          delivery_country: customerData.delivery_country,
          custom_1: request.custom_1,
          custom_2: request.custom_2,
          // Recurring payment fields
          recurrence: paymentData.recurrence,
          duration: paymentData.duration,
        };

        console.log('Starting PayHere payment with data:', payment);

        // Step 4: Start PayHere payment popup
        window.payhere.startPayment(payment);

      } catch (error) {
        console.error('Error starting payment:', error);
        resolve({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred',
        });
      }
    });
  }

  /**
   * Check if user has active subscription
   */
  static async hasActiveSubscription(token: string, planType: string): Promise<boolean> {
    try {
      const subscription = await this.getSubscriptionStatus(token, planType);
      return subscription?.active === true && subscription?.status === 'ACTIVE';
    } catch (error) {
      console.error('Error checking subscription status:', error);
      return false;
    }
  }

  /**
   * Get plan pricing information
   */
  static getPlanInfo(planType: 'standard' | 'pro') {
    const plans = {
      standard: {
        name: 'Standard Plan',
        price: 0,
        currency: 'LKR',
        features: [
          'Up to 5 influencer searches/month',
          'Basic analytics dashboard',
          'Email support',
          'Standard search filters',
          'Basic export options',
        ],
      },
      pro: {
        name: 'Pro Plan',
        price: 2500,
        currency: 'LKR',
        features: [
          'Unlimited influencer searches',
          'Advanced analytics and insights',
          'Priority customer support',
          'Advanced filtering and targeting',
          'Export all data formats',
          'Campaign management tools',
          'Competitor analysis',
          'Custom branding options',
          'API access',
        ],
      },
    };

    return plans[planType];
  }
}

export default PayHereService;