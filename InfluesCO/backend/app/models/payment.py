"""
Payment and Subscription Models
Database models for PayHere payment integration following PayHere API documentation structure
"""

from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

from app.payment_config import (
    PaymentPlan, 
    PaymentCurrency, 
    SubscriptionStatus, 
    PaymentStatus,
    RecurrencePeriod
)


class PaymentMethod(BaseModel):
    """Payment method details from PayHere response"""
    method: str  # VISA, MASTER, AMEX, EZCASH, etc.
    card_customer_name: Optional[str] = None
    card_no: Optional[str] = None  # Masked card number
    card_expiry: Optional[str] = None  # MMYY format


class AmountDetail(BaseModel):
    """Payment amount breakdown from PayHere"""
    currency: str
    gross: float
    fee: float
    net: float
    exchange_rate: float = 1.0
    exchange_from: str
    exchange_to: str


class PaymentItem(BaseModel):
    """Individual payment item details"""
    name: str
    quantity: int = 1
    currency: str
    unit_price: float
    total_price: float


class CustomerDetails(BaseModel):
    """Customer information for payments"""
    first_name: str
    last_name: str
    email: str
    phone: str
    address: str
    city: str
    country: str = "Sri Lanka"
    
    # Optional delivery details
    delivery_address: Optional[str] = None
    delivery_city: Optional[str] = None
    delivery_country: Optional[str] = None


class Payment(Document):
    """
    Payment record following PayHere payment notification structure
    Based on PayHere Recurring API documentation response format
    """
    # PayHere identifiers
    payment_id: str = Field(..., description="Unique PayHere payment ID")
    order_id: str = Field(..., description="Merchant order ID")
    subscription_id: Optional[str] = Field(None, description="PayHere subscription ID for recurring payments")
    
    # Payment details
    amount: float = Field(..., description="Payment amount")
    currency: str = Field(default="LKR", description="Payment currency")
    payhere_amount: float = Field(..., description="Amount processed by PayHere")
    payhere_currency: str = Field(..., description="Currency processed by PayHere")
    
    # Status information
    status_code: str = Field(..., description="PayHere status code (2=success, 0=pending, etc.)")
    status_message: Optional[str] = Field(None, description="Payment status message")
    
    # Security
    md5sig: str = Field(..., description="PayHere MD5 signature for verification")
    verified: bool = Field(default=False, description="Whether payment signature was verified")
    
    # Customer information
    customer: CustomerDetails
    
    # Payment method details
    payment_method: Optional[PaymentMethod] = None
    
    # Amount breakdown
    amount_detail: Optional[AmountDetail] = None
    
    # Items purchased
    items: List[PaymentItem] = []
    
    # Recurring payment specific fields
    recurring: bool = Field(default=False, description="Whether this is a recurring payment")
    message_type: Optional[str] = Field(None, description="AUTHORIZATION_SUCCESS, RECURRING_INSTALLMENT_SUCCESS, etc.")
    
    # Custom parameters
    custom_1: Optional[str] = None
    custom_2: Optional[str] = None
    
    # Timestamps
    payment_date: datetime = Field(default_factory=datetime.utcnow)
    payhere_date: Optional[str] = Field(None, description="Date from PayHere notification")
    
    # Internal tracking
    user_id: str = Field(..., description="InfluesCO user ID")
    processed: bool = Field(default=False, description="Whether payment has been processed by our system")
    
    class Settings:
        name = "payments"
        indexes = [
            "payment_id",
            "order_id", 
            "subscription_id",
            "user_id",
            "status_code",
            "payment_date"
        ]


class Subscription(Document):
    """
    Subscription record following PayHere Recurring API structure
    Based on PayHere Subscription Manager API documentation format
    """
    # PayHere identifiers
    subscription_id: str = Field(..., description="Unique PayHere subscription ID")
    order_id: str = Field(..., description="Original order ID that created this subscription")
    
    # Subscription details
    plan_type: PaymentPlan = Field(..., description="InfluesCO subscription plan")
    description: str = Field(..., description="Subscription description")
    
    # Pricing
    amount: float = Field(..., description="Subscription amount per billing cycle")
    currency: str = Field(default="LKR", description="Subscription currency")
    
    # Recurrence details
    recurrence: str = Field(..., description="Billing frequency (e.g., '1 Month')")
    duration: str = Field(default="Forever", description="Subscription duration")
    startup_fee: float = Field(default=0.0, description="One-time setup fee")
    
    # Status tracking
    status: SubscriptionStatus = Field(..., description="Current subscription status")
    item_rec_status: Optional[str] = Field(None, description="PayHere internal status code")
    
    # Schedule information
    created_date: datetime = Field(default_factory=datetime.utcnow)
    next_payment_date: Optional[datetime] = Field(None, description="Next scheduled payment")
    item_rec_date_next: Optional[str] = Field(None, description="Next payment date from PayHere (YYYY-MM-DD)")
    
    # Payment tracking
    installments_paid: int = Field(default=0, description="Number of successful payments")
    item_rec_install_paid: Optional[int] = Field(None, description="Payments count from PayHere")
    total_amount_paid: float = Field(default=0.0, description="Total amount paid to date")
    
    # Customer information
    customer: CustomerDetails
    
    # Payment method
    payment_method: Optional[PaymentMethod] = None
    
    # Amount breakdown for last payment
    amount_detail: Optional[AmountDetail] = None
    
    # Items in subscription
    items: List[PaymentItem] = []
    
    # Internal tracking
    user_id: str = Field(..., description="InfluesCO user ID")
    active: bool = Field(default=True, description="Whether subscription is active in our system")
    cancel_at_period_end: bool = Field(default=False, description="Whether to cancel at end of current billing period")
    
    # Metadata
    custom_1: Optional[str] = None
    custom_2: Optional[str] = None
    
    # Audit trail
    created_by: Optional[str] = Field(None, description="User who created subscription")
    last_modified: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "subscriptions"
        indexes = [
            "subscription_id",
            "order_id",
            "user_id", 
            "plan_type",
            "status",
            "next_payment_date",
            "created_date"
        ]


# Pydantic models for API requests/responses

class SubscriptionCreateRequest(BaseModel):
    """Request model for creating a new subscription"""
    plan_type: PaymentPlan
    customer: CustomerDetails
    custom_1: Optional[str] = None
    custom_2: Optional[str] = None


class SubscriptionResponse(BaseModel):
    """Response model for subscription data"""
    subscription_id: Optional[str] = None
    order_id: str
    plan_type: PaymentPlan
    amount: float
    currency: str
    recurrence: str
    status: SubscriptionStatus
    next_payment_date: Optional[datetime] = None
    installments_paid: int
    total_amount_paid: float
    active: bool
    created_date: datetime


class PaymentHashRequest(BaseModel):
    """Request model for generating payment hash"""
    order_id: str
    amount: float
    currency: str = "LKR"
    plan_type: PaymentPlan
    customer: CustomerDetails
    custom_1: Optional[str] = None
    custom_2: Optional[str] = None


class PaymentHashResponse(BaseModel):
    """Response model for payment hash generation"""
    hash: str
    merchant_id: str
    order_id: str
    amount: str  # Formatted amount
    currency: str
    recurrence: Optional[str] = None
    duration: str = "Forever"
    checkout_url: str
    # URLs for PayHere form
    notify_url: str
    return_url: str
    cancel_url: str


class PayHereNotification(BaseModel):
    """Model for PayHere payment notification webhook data"""
    # Required fields from PayHere
    merchant_id: str
    order_id: str
    payment_id: str
    payhere_amount: float
    payhere_currency: str
    status_code: str
    md5sig: str
    
    # Optional fields
    subscription_id: Optional[str] = None
    custom_1: Optional[str] = None
    custom_2: Optional[str] = None
    method: Optional[str] = None
    status_message: Optional[str] = None
    
    # Recurring payment specific fields
    recurring: Optional[str] = None  # "1" for recurring, "0" for one-time
    message_type: Optional[str] = None
    item_recurrence: Optional[str] = None
    item_duration: Optional[str] = None
    item_rec_status: Optional[str] = None
    item_rec_date_next: Optional[str] = None
    item_rec_install_paid: Optional[str] = None
    
    # Card details (if available)
    card_holder_name: Optional[str] = None
    card_no: Optional[str] = None
    card_expiry: Optional[str] = None


class SubscriptionListResponse(BaseModel):
    """Response model for listing subscriptions"""
    subscriptions: List[SubscriptionResponse]
    total: int
    page: int = 1
    page_size: int = 10


class PaymentListResponse(BaseModel):
    """Response model for listing payments"""
    payments: List[Dict[str, Any]]  # Simplified payment data
    total: int
    page: int = 1 
    page_size: int = 10


# Export models
__all__ = [
    "Payment",
    "Subscription", 
    "CustomerDetails",
    "PaymentMethod",
    "AmountDetail", 
    "PaymentItem",
    "SubscriptionCreateRequest",
    "SubscriptionResponse",
    "PaymentHashRequest", 
    "PaymentHashResponse",
    "PayHereNotification",
    "SubscriptionListResponse",
    "PaymentListResponse"
]