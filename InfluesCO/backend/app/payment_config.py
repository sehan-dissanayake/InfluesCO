"""
PayHere Payment Configuration
Utility classes and functions for PayHere payment integration
"""

from enum import Enum
from typing import Optional
from app.config import settings


class PaymentPlan(str, Enum):
    """Subscription plan types"""
    STANDARD = "standard"
    PRO = "pro"


class PaymentCurrency(str, Enum):
    """Supported currencies"""
    LKR = "LKR"
    USD = "USD"


class SubscriptionStatus(str, Enum):
    """Subscription status values from PayHere"""
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class PaymentStatus(str, Enum):
    """Payment status codes from PayHere documentation"""
    SUCCESS = "2"
    PENDING = "0" 
    CANCELLED = "-1"
    FAILED = "-2"
    CHARGEDBACK = "-3"


class RecurrencePeriod(str, Enum):
    """Supported recurrence periods"""
    MONTH = "1 Month"
    QUARTER = "3 Month" 
    HALF_YEAR = "6 Month"
    YEAR = "1 Year"


class PayHereConfig:
    """PayHere configuration helper class"""
    
    @staticmethod
    def get_checkout_url() -> str:
        """Get PayHere checkout URL based on environment"""
        return settings.payhere_checkout_url
    
    @staticmethod
    def get_api_base_url() -> str:
        """Get PayHere API base URL"""
        return settings.payhere_api_base_url
    
    @staticmethod
    def is_sandbox() -> bool:
        """Check if running in sandbox mode"""
        return settings.payhere_sandbox_mode
    
    @staticmethod
    def get_merchant_credentials() -> tuple[str, str]:
        """Get merchant ID and secret"""
        merchant_id = settings.payhere_merchant_id
        merchant_secret = settings.payhere_merchant_secret
        
        if not merchant_id or not merchant_secret:
            raise ValueError("PayHere merchant credentials not configured. Please set PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET environment variables.")
        
        return merchant_id, merchant_secret
    
    @staticmethod
    def get_notification_urls() -> dict[str, str]:
        """Get notification URLs for PayHere"""
        return {
            "notify_url": settings.payhere_notify_url,
            "return_url": settings.payhere_return_url,
            "cancel_url": settings.payhere_cancel_url
        }


class PlanPricing:
    """Subscription plan pricing configuration"""
    
    PLANS = {
        PaymentPlan.STANDARD: {
            "name": "Standard Plan",
            "price": 0.00,
            "currency": PaymentCurrency.LKR,
            "recurrence": None,  # Free plan
            "features": [
                "Up to 5 influencer searches/month",
                "Basic analytics dashboard", 
                "Email support",
                "Standard search filters",
                "Basic export options"
            ]
        },
        PaymentPlan.PRO: {
            "name": "Pro Plan",
            "price": 2500.00,  # Monthly price in LKR
            "currency": PaymentCurrency.LKR,
            "recurrence": RecurrencePeriod.MONTH,
            "features": [
                "Unlimited influencer searches",
                "Advanced analytics and insights",
                "Priority customer support",
                "Advanced filtering and targeting", 
                "Export all data formats",
                "Campaign management tools",
                "Competitor analysis",
                "Custom branding options",
                "API access"
            ]
        }
    }
    
    @classmethod
    def get_plan_info(cls, plan: PaymentPlan) -> dict:
        """Get plan information"""
        return cls.PLANS.get(plan, cls.PLANS[PaymentPlan.STANDARD])
    
    @classmethod
    def get_plan_price(cls, plan: PaymentPlan) -> float:
        """Get plan price"""
        return cls.PLANS.get(plan, {}).get("price", 0.00)
    
    @classmethod
    def get_plan_recurrence(cls, plan: PaymentPlan) -> Optional[str]:
        """Get plan recurrence period"""
        return cls.PLANS.get(plan, {}).get("recurrence")
    
    @classmethod
    def is_paid_plan(cls, plan: PaymentPlan) -> bool:
        """Check if plan requires payment"""
        return cls.get_plan_price(plan) > 0


# Export commonly used items
__all__ = [
    "PaymentPlan",
    "PaymentCurrency", 
    "SubscriptionStatus",
    "PaymentStatus",
    "RecurrencePeriod",
    "PayHereConfig",
    "PlanPricing"
]