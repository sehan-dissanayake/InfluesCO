"""
PayHere Payment Hash Generation Service
Implements secure hash generation following PayHere documentation requirements
"""

import hashlib
import logging
from typing import Tuple, Optional
from decimal import Decimal

from app.config import settings
from app.payment_config import PayHereConfig, PlanPricing, PaymentPlan
from app.models.payment import PaymentHashRequest, PaymentHashResponse, PayHereNotification

logger = logging.getLogger(__name__)


class PayHereHashService:
    """
    Service for generating and verifying PayHere payment hashes
    Following PayHere documentation security requirements
    """
    
    @staticmethod
    def _format_amount(amount: float) -> str:
        """
        Format amount according to PayHere requirements
        Must be in format: 1000.00 (with 2 decimal places, no commas)
        """
        # Convert to Decimal for precise formatting
        decimal_amount = Decimal(str(amount))
        # Format with exactly 2 decimal places, no thousands separators
        return f"{decimal_amount:.2f}"
    
    @staticmethod
    def _compute_md5(input_string: str) -> str:
        """Compute MD5 hash and return uppercase"""
        return hashlib.md5(input_string.encode('utf-8')).hexdigest().upper()
    
    @classmethod
    def generate_payment_hash(
        cls,
        merchant_id: str,
        order_id: str, 
        amount: float,
        currency: str,
        merchant_secret: str
    ) -> str:
        """
        Generate payment hash following PayHere documentation formula:
        hash = to_upper_case(md5(merchant_id + order_id + amount + currency + to_upper_case(md5(merchant_secret))))
        
        Args:
            merchant_id: PayHere merchant ID
            order_id: Unique order identifier
            amount: Payment amount
            currency: Currency code (LKR/USD)
            merchant_secret: PayHere merchant secret
            
        Returns:
            Generated hash string
        """
        try:
            # Format amount according to PayHere requirements
            formatted_amount = cls._format_amount(amount)
            
            # Step 1: Hash the merchant secret
            hashed_secret = cls._compute_md5(merchant_secret)
            
            # Step 2: Create the main hash string
            hash_string = f"{merchant_id}{order_id}{formatted_amount}{currency}{hashed_secret}"
            
            # Step 3: Generate final hash
            final_hash = cls._compute_md5(hash_string)
            
            logger.info(f"Generated hash for order {order_id}, amount {formatted_amount} {currency}")
            
            return final_hash
            
        except Exception as e:
            logger.error(f"Error generating payment hash: {e}")
            raise ValueError(f"Failed to generate payment hash: {e}")
    
    @classmethod
    def verify_payment_notification(
        cls,
        notification: PayHereNotification,
        merchant_secret: str
    ) -> bool:
        """
        Verify PayHere payment notification signature
        Following PayHere documentation verification process:
        md5sig = md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5(merchant_secret))
        
        Args:
            notification: PayHere notification data
            merchant_secret: PayHere merchant secret
            
        Returns:
            True if signature is valid, False otherwise
        """
        try:
            # Format amount according to PayHere requirements
            formatted_amount = cls._format_amount(notification.payhere_amount)
            
            # Step 1: Hash the merchant secret
            hashed_secret = cls._compute_md5(merchant_secret)
            
            # Step 2: Create verification hash string
            # Note: For notifications, we use payhere_amount and payhere_currency from the notification
            verification_string = (
                f"{notification.merchant_id}"
                f"{notification.order_id}"
                f"{formatted_amount}"
                f"{notification.payhere_currency}"
                f"{notification.status_code}"
                f"{hashed_secret}"
            )
            
            # Step 3: Generate verification hash
            local_hash = cls._compute_md5(verification_string)
            
            # Step 4: Compare with received hash
            is_valid = local_hash == notification.md5sig.upper()
            
            if is_valid:
                logger.info(f"Payment notification verified for order {notification.order_id}")
            else:
                logger.warning(f"Payment notification verification failed for order {notification.order_id}")
                logger.warning(f"Expected: {local_hash}, Received: {notification.md5sig}")
            
            return is_valid
            
        except Exception as e:
            logger.error(f"Error verifying payment notification: {e}")
            return False
    
    @classmethod
    def generate_subscription_hash_data(
        cls,
        request: PaymentHashRequest
    ) -> PaymentHashResponse:
        """
        Generate complete hash data for subscription payment
        
        Args:
            request: Payment hash request data
            
        Returns:
            Complete payment hash response with all required data
        """
        try:
            # Get merchant credentials
            merchant_id, merchant_secret = PayHereConfig.get_merchant_credentials()
            
            # Get plan information
            plan_info = PlanPricing.get_plan_info(request.plan_type)
            
            # Use plan price if amount not specified
            amount = request.amount if request.amount > 0 else plan_info["price"]
            
            # Generate hash
            payment_hash = cls.generate_payment_hash(
                merchant_id=merchant_id,
                order_id=request.order_id,
                amount=amount,
                currency=request.currency,
                merchant_secret=merchant_secret
            )
            
            # Get notification URLs
            urls = PayHereConfig.get_notification_urls()
            
            # Get recurrence for subscription
            recurrence = plan_info.get("recurrence")
            
            return PaymentHashResponse(
                hash=payment_hash,
                merchant_id=merchant_id,
                order_id=request.order_id,
                amount=cls._format_amount(amount),
                currency=request.currency,
                recurrence=recurrence,
                duration="Forever" if recurrence else None,
                checkout_url=PayHereConfig.get_checkout_url(),
                notify_url=urls["notify_url"],
                return_url=urls["return_url"],
                cancel_url=urls["cancel_url"]
            )
            
        except Exception as e:
            logger.error(f"Error generating subscription hash data: {e}")
            raise ValueError(f"Failed to generate subscription hash data: {e}")


class PayHereOrderService:
    """Service for managing PayHere order IDs and tracking"""
    
    @staticmethod
    def generate_order_id(user_id: str, plan_type: PaymentPlan) -> str:
        """
        Generate unique order ID for PayHere payments
        Format: INFLUES_{plan}_{user_id}_{timestamp}
        """
        import time
        timestamp = int(time.time())
        return f"INFLUES_{plan_type.value.upper()}_{user_id}_{timestamp}"
    
    @staticmethod
    def parse_order_id(order_id: str) -> Optional[Tuple[str, str, str]]:
        """
        Parse order ID to extract components
        Returns: (plan_type, user_id, timestamp) or None if invalid format
        """
        try:
            parts = order_id.split('_')
            if len(parts) >= 4 and parts[0] == 'INFLUES':
                plan_type = parts[1].lower()
                user_id = parts[2]
                timestamp = parts[3]
                return plan_type, user_id, timestamp
        except Exception:
            pass
        return None
    
    @staticmethod
    def is_valid_order_format(order_id: str) -> bool:
        """Check if order ID follows expected format"""
        return PayHereOrderService.parse_order_id(order_id) is not None


# Utility functions for common operations
def generate_subscription_payment_data(
    user_id: str,
    plan_type: PaymentPlan,
    customer_data: dict
) -> PaymentHashResponse:
    """
    Convenience function to generate complete payment data for subscription
    
    Args:
        user_id: InfluesCO user ID
        plan_type: Subscription plan type
        customer_data: Customer information dictionary
        
    Returns:
        Complete payment hash response
    """
    from app.models.payment import CustomerDetails
    
    # Generate order ID
    order_id = PayHereOrderService.generate_order_id(user_id, plan_type)
    
    # Create customer details
    customer = CustomerDetails(**customer_data)
    
    # Get plan price
    amount = PlanPricing.get_plan_price(plan_type)
    
    # Create hash request
    hash_request = PaymentHashRequest(
        order_id=order_id,
        amount=amount,
        currency="LKR",
        plan_type=plan_type,
        customer=customer
    )
    
    # Generate hash data
    return PayHereHashService.generate_subscription_hash_data(hash_request)


def verify_webhook_notification(notification_data: dict) -> Tuple[bool, Optional[PayHereNotification]]:
    """
    Convenience function to verify webhook notification
    
    Args:
        notification_data: Raw notification data from PayHere
        
    Returns:
        Tuple of (is_valid, parsed_notification)
    """
    try:
        # Parse notification
        notification = PayHereNotification(**notification_data)
        
        # Get merchant secret
        _, merchant_secret = PayHereConfig.get_merchant_credentials()
        
        # Verify signature
        is_valid = PayHereHashService.verify_payment_notification(notification, merchant_secret)
        
        return is_valid, notification
        
    except Exception as e:
        logger.error(f"Error parsing webhook notification: {e}")
        return False, None


# Export main classes and functions
__all__ = [
    "PayHereHashService",
    "PayHereOrderService", 
    "generate_subscription_payment_data",
    "verify_webhook_notification"
]