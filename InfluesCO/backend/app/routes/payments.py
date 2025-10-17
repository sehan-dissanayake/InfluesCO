"""
Payment and Subscription API Routes
FastAPI endpoints for PayHere payment integration following Recurring API documentation
"""

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from typing import List, Optional
import logging
import time
from datetime import datetime, timedelta

from app.dependencies import get_current_user
from app.config import settings
from app.models.user import User
from app.models.payment import (
    SubscriptionCreateRequest,
    SubscriptionResponse, 
    PaymentHashRequest,
    PaymentHashResponse,
    PayHereNotification,
    SubscriptionListResponse,
    Subscription,
    Payment,
    CustomerDetails
)
from app.services.payment_service import (
    PayHereHashService,
    PayHereOrderService,
    generate_subscription_payment_data,
    verify_webhook_notification
)
from app.payment_config import PaymentPlan, PlanPricing, SubscriptionStatus, PaymentStatus

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/payments", tags=["payments"])


# Subscription Management Endpoints

@router.post("/subscription/create", response_model=PaymentHashResponse)
async def create_subscription(
    request: SubscriptionCreateRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Create a new subscription and generate payment hash
    Following PayHere Recurring API documentation structure
    """
    try:
        logger.info(f"Creating subscription for user {current_user.id}, plan {request.plan_type}")
        
        # Validate plan type
        if not PlanPricing.is_paid_plan(request.plan_type):
            logger.warning(f"Attempt to create subscription for free plan: {request.plan_type}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot create subscription for free plan"
            )
        
        logger.info(f"Plan validation passed for {request.plan_type}")
        
        # Check if user already has active subscription for this plan
        existing_subscription = await Subscription.find_one({
            "user_id": str(current_user.id),
            "plan_type": request.plan_type,
            "status": SubscriptionStatus.ACTIVE
        })
        
        if existing_subscription:
            logger.warning(f"User {current_user.id} already has active subscription for {request.plan_type}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"User already has active {request.plan_type} subscription"
            )
        
        logger.info(f"No existing subscription found, proceeding with creation")
        
        # Generate payment data
        customer_data = request.customer.dict()
        logger.info(f"Customer data: {customer_data}")
        
        payment_data = generate_subscription_payment_data(
            user_id=str(current_user.id),
            plan_type=request.plan_type,
            customer_data=customer_data
        )
        
        logger.info(f"Successfully created subscription payment data for user {current_user.id}")
        
        return payment_data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating subscription: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create subscription: {str(e)}"
        )


@router.get("/subscription/status", response_model=Optional[SubscriptionResponse])
async def get_subscription_status(
    plan_type: Optional[PaymentPlan] = None,
    current_user: User = Depends(get_current_user)
):
    """
    Get current subscription status for user
    """
    try:
        query = {"user_id": str(current_user.id)}
        if plan_type:
            query["plan_type"] = plan_type
        
        # Get most recent active subscription
        subscription = await Subscription.find_one(
            query,
            sort=[("created_date", -1)]
        )
        
        if not subscription:
            return None
        
        return SubscriptionResponse(
            subscription_id=subscription.subscription_id,
            order_id=subscription.order_id,
            plan_type=subscription.plan_type,
            amount=subscription.amount,
            currency=subscription.currency,
            recurrence=subscription.recurrence,
            status=subscription.status,
            next_payment_date=subscription.next_payment_date,
            installments_paid=subscription.installments_paid,
            total_amount_paid=subscription.total_amount_paid,
            active=subscription.active,
            created_date=subscription.created_date
        )
        
    except Exception as e:
        logger.error(f"Error getting subscription status: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get subscription status"
        )


@router.get("/subscriptions", response_model=SubscriptionListResponse)
async def list_user_subscriptions(
    page: int = 1,
    page_size: int = 10,
    current_user: User = Depends(get_current_user)
):
    """
    List all subscriptions for current user
    """
    try:
        skip = (page - 1) * page_size
        
        # Get subscriptions for user
        subscriptions = await Subscription.find(
            {"user_id": str(current_user.id)}
        ).sort([("created_date", -1)]).skip(skip).limit(page_size).to_list()
        
        # Get total count
        total = await Subscription.find({"user_id": str(current_user.id)}).count()
        
        # Convert to response format
        subscription_responses = [
            SubscriptionResponse(
                subscription_id=sub.subscription_id,
                order_id=sub.order_id,
                plan_type=sub.plan_type,
                amount=sub.amount,
                currency=sub.currency,
                recurrence=sub.recurrence,
                status=sub.status,
                next_payment_date=sub.next_payment_date,
                installments_paid=sub.installments_paid,
                total_amount_paid=sub.total_amount_paid,
                active=sub.active,
                created_date=sub.created_date
            )
            for sub in subscriptions
        ]
        
        return SubscriptionListResponse(
            subscriptions=subscription_responses,
            total=total,
            page=page,
            page_size=page_size
        )
        
    except Exception as e:
        logger.error(f"Error listing subscriptions: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list subscriptions"
        )


@router.post("/hash/generate", response_model=PaymentHashResponse)
async def generate_payment_hash(
    request: PaymentHashRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Generate payment hash for manual payment processing
    Useful for frontend PayHere JavaScript SDK integration
    """
    try:
        # Generate order ID if not provided
        if not request.order_id:
            request.order_id = PayHereOrderService.generate_order_id(
                str(current_user.id), 
                request.plan_type
            )
        
        # Generate hash data
        hash_data = PayHereHashService.generate_subscription_hash_data(request)
        
        logger.info(f"Generated payment hash for user {current_user.id}, order {request.order_id}")
        
        return hash_data
        
    except Exception as e:
        logger.error(f"Error generating payment hash: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate payment hash"
        )


# Payment Webhook Handler

@router.post("/webhook")
async def handle_payment_notification(
    request: Request,
    background_tasks: BackgroundTasks
):
    """
    Handle PayHere payment notification webhook
    Following PayHere documentation Step 3: Verifying Payment Status
    
    This endpoint receives payment notifications from PayHere and processes them
    """
    try:
        # Get form data from PayHere (application/x-www-form-urlencoded)
        form_data = await request.form()
        notification_data = dict(form_data)
        
        logger.info(f"Received payment notification: {notification_data.get('order_id', 'unknown')}")
        
        # Verify notification signature
        is_valid, notification = verify_webhook_notification(notification_data)
        
        if not is_valid or not notification:
            logger.warning(f"Invalid payment notification received")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid notification signature"
            )
        
        # Process notification in background
        background_tasks.add_task(process_payment_notification, notification)
        
        # Return success response to PayHere
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={"status": "success", "message": "Notification received"}
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error handling payment notification: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process notification"
        )


# Background task for processing notifications
async def process_payment_notification(notification: PayHereNotification):
    """
    Process verified payment notification
    Updates subscription and payment records
    """
    try:
        logger.info(f"Processing notification for order {notification.order_id}")
        
        # Parse order ID to get user info
        order_info = PayHereOrderService.parse_order_id(notification.order_id)
        if not order_info:
            logger.error(f"Invalid order ID format: {notification.order_id}")
            return
        
        plan_type_str, user_id, timestamp = order_info
        
        # Create or update payment record
        payment = Payment(
            payment_id=notification.payment_id,
            order_id=notification.order_id,
            subscription_id=notification.subscription_id,
            amount=float(notification.payhere_amount),
            currency=notification.payhere_currency,
            payhere_amount=notification.payhere_amount,
            payhere_currency=notification.payhere_currency,
            status_code=notification.status_code,
            status_message=notification.status_message,
            md5sig=notification.md5sig,
            verified=True,
            customer=CustomerDetails(
                first_name="",
                last_name="", 
                email="",
                phone="",
                address="",
                city="",
                country=""
            ),  # Will be updated with actual customer data
            recurring=notification.recurring == "1" if notification.recurring else False,
            message_type=notification.message_type,
            custom_1=notification.custom_1,
            custom_2=notification.custom_2,
            user_id=user_id,
            processed=False,
            payhere_date=datetime.utcnow().isoformat()
        )
        
        # Add payment method details if available
        if notification.method:
            from app.models.payment import PaymentMethod
            payment.payment_method = PaymentMethod(
                method=notification.method,
                card_customer_name=notification.card_holder_name,
                card_no=notification.card_no,
                card_expiry=notification.card_expiry
            )
        
        await payment.insert()
        
        # Handle subscription updates
        if notification.subscription_id:
            await update_subscription_from_notification(notification, user_id, plan_type_str)
        
        # Mark payment as processed
        payment.processed = True
        await payment.save()
        
        logger.info(f"Successfully processed notification for order {notification.order_id}")
        
    except Exception as e:
        logger.error(f"Error processing payment notification: {e}")


async def update_subscription_from_notification(
    notification: PayHereNotification, 
    user_id: str, 
    plan_type_str: str
):
    """Update subscription based on payment notification"""
    try:
        plan_type = PaymentPlan(plan_type_str)
        
        # Find existing subscription
        subscription = await Subscription.find_one({
            "subscription_id": notification.subscription_id
        })
        
        if not subscription:
            # CRITICAL: Only create subscription if payment was successful
            # This prevents failed payments from creating active subscriptions
            if notification.status_code != PaymentStatus.SUCCESS:
                logger.warning(
                    f"Skipping subscription creation for order {notification.order_id} - "
                    f"payment status is {notification.status_code} (not successful)"
                )
                return
            
            # Create new subscription record ONLY for successful payments
            plan_info = PlanPricing.get_plan_info(plan_type)
            
            subscription = Subscription(
                subscription_id=notification.subscription_id,
                order_id=notification.order_id,
                plan_type=plan_type,
                description=f"InfluesCO {plan_info['name']}",
                amount=float(notification.payhere_amount),
                currency=notification.payhere_currency,
                recurrence=notification.item_recurrence or plan_info.get("recurrence", "1 Month"),
                duration=notification.item_duration or "Forever",
                status=SubscriptionStatus.ACTIVE,
                user_id=user_id,
                customer=CustomerDetails(
                    first_name="",
                    last_name="",
                    email="", 
                    phone="",
                    address="",
                    city="",
                    country=""
                ),  # Will be updated with actual data
                installments_paid=1,  # First payment
                total_amount_paid=float(notification.payhere_amount),
                active=True
            )
            logger.info(f"Created new subscription {notification.subscription_id} for successful payment")
        else:
            # Update existing subscription based on notification
            if notification.status_code == PaymentStatus.SUCCESS:
                subscription.status = SubscriptionStatus.ACTIVE
                subscription.active = True
                subscription.installments_paid += 1
                subscription.total_amount_paid += float(notification.payhere_amount)
                
                # Update next payment date
                if notification.item_rec_date_next:
                    try:
                        subscription.next_payment_date = datetime.strptime(
                            notification.item_rec_date_next, 
                            "%Y-%m-%d"
                        )
                    except ValueError:
                        pass
            
            elif notification.status_code in [PaymentStatus.FAILED, PaymentStatus.CANCELLED]:
                if notification.message_type in ["RECURRING_INSTALLMENT_FAILED", "RECURRING_STOPPED"]:
                    subscription.status = SubscriptionStatus.FAILED
                    subscription.active = False
        
        # Update subscription status from PayHere
        if notification.item_rec_status:
            if notification.item_rec_status == "-1":
                subscription.status = SubscriptionStatus.CANCELLED
                subscription.active = False
            elif notification.item_rec_status == "1":
                subscription.status = SubscriptionStatus.COMPLETED
        
        subscription.last_modified = datetime.utcnow()
        await subscription.save()
        
        logger.info(f"Updated subscription {subscription.subscription_id} status to {subscription.status}")
        
    except Exception as e:
        logger.error(f"Error updating subscription: {e}")


# Health check endpoint
@router.get("/health")
async def payment_health_check():
    """Health check for payment system"""
    return {"status": "healthy", "service": "payments", "timestamp": datetime.utcnow()}


@router.get("/verify-payment/{order_id}")
async def verify_payment_status(
    order_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Verify payment status after PayHere checkout
    Returns payment and subscription status for the given order
    """
    try:
        logger.info(f"Verifying payment status for order {order_id}")
        
        # Parse order ID to verify it belongs to current user
        order_info = PayHereOrderService.parse_order_id(order_id)
        if not order_info:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid order ID format"
            )
        
        plan_type_str, user_id, timestamp = order_info
        
        # Verify the user matches
        if user_id != str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Order does not belong to current user"
            )
        
        # Find payment record for this order
        payment = await Payment.find_one({
            "order_id": order_id,
            "user_id": user_id
        })
        
        # Find subscription for this order
        subscription = await Subscription.find_one({
            "order_id": order_id,
            "user_id": user_id
        })
        
        # Determine overall status
        payment_success = False
        subscription_active = False
        payment_status_code = None
        payment_message = "Payment not found"
        
        if payment:
            # PayHere status codes: 2 = success, 0 = pending, -1 = canceled, -2 = failed, -3 = chargedback
            payment_success = payment.status_code == PaymentStatus.SUCCESS and payment.verified
            payment_status_code = payment.status_code
            payment_message = payment.status_message or "Payment processed"
            logger.info(f"Payment found: status={payment.status_code}, verified={payment.verified}")
        else:
            logger.warning(f"No payment record found for order {order_id}")
        
        if subscription:
            subscription_active = subscription.status == SubscriptionStatus.ACTIVE and subscription.active
            logger.info(f"Subscription found: status={subscription.status}, active={subscription.active}")
        else:
            logger.warning(f"No subscription found for order {order_id}")
        
        return {
            "order_id": order_id,
            "payment_verified": payment_success,
            "subscription_active": subscription_active,
            "payment_status": payment_status_code,
            "payment_message": payment_message,
            "subscription_id": subscription.subscription_id if subscription else None,
            "subscription_status": subscription.status if subscription else None,
            "success": payment_success and subscription_active
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error verifying payment status: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to verify payment status: {str(e)}"
        )


# Testing endpoint for simulating successful payment (only in sandbox mode)
@router.post("/simulate-success/{order_id}")
async def simulate_payment_success(
    order_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Simulate a successful payment for testing purposes
    Only works in sandbox mode for development
    """
    try:
        if not settings.payhere_sandbox_mode:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This endpoint is only available in sandbox mode"
            )
        
        logger.info(f"Simulating successful payment for order {order_id}")
        
        # Parse order ID to get user info
        order_info = PayHereOrderService.parse_order_id(order_id)
        if not order_info:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid order ID format"
            )
        
        plan_type_str, user_id, timestamp = order_info
        
        # Verify the user matches
        if user_id != str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Order does not belong to current user"
            )
        
        plan_type = PaymentPlan(plan_type_str)
        plan_info = PlanPricing.get_plan_info(plan_type)
        
        # Create a simulated subscription
        subscription_id = f"RECV_{int(time.time())}"
        
        subscription = Subscription(
            subscription_id=subscription_id,
            order_id=order_id,
            plan_type=plan_type,
            description=f"InfluesCO {plan_info['name']}",
            amount=float(plan_info['price']),
            currency="LKR",
            recurrence=plan_info.get("recurrence", "1 Month"),
            duration="Forever",
            status=SubscriptionStatus.ACTIVE,
            user_id=user_id,
            customer=CustomerDetails(
                first_name=current_user.full_name.split(' ')[0] if current_user.full_name else "",
                last_name=' '.join(current_user.full_name.split(' ')[1:]) if current_user.full_name else "",
                email=current_user.email,
                phone="",
                address="",
                city="",
                country="LK"
            ),
            installments_paid=1,
            total_amount_paid=float(plan_info['price']),
            active=True,
            created_date=datetime.utcnow(),
            last_modified=datetime.utcnow(),
            next_payment_date=datetime.utcnow() + timedelta(days=30)  # Next month
        )
        
        await subscription.insert()
        
        # Create a simulated payment record
        payment = Payment(
            payment_id=f"PAY_{int(time.time())}",
            order_id=order_id,
            subscription_id=subscription_id,
            amount=float(plan_info['price']),
            currency="LKR",
            payhere_amount=str(plan_info['price']),
            payhere_currency="LKR",
            status_code=PaymentStatus.SUCCESS,
            status_message="Simulated successful payment",
            md5sig="SIMULATED",
            verified=True,
            customer=CustomerDetails(
                first_name=current_user.full_name.split(' ')[0] if current_user.full_name else "",
                last_name=' '.join(current_user.full_name.split(' ')[1:]) if current_user.full_name else "",
                email=current_user.email,
                phone="",
                address="",
                city="",
                country="LK"
            ),
            recurring=True,
            message_type="RECURRING_INSTALLMENT_SUCCESS",
            user_id=user_id,
            processed=True,
            payhere_date=datetime.utcnow().isoformat()
        )
        
        await payment.insert()
        
        logger.info(f"Successfully created simulated subscription {subscription_id} for user {current_user.id}")
        
        return {
            "status": "success",
            "message": "Payment simulated successfully",
            "subscription_id": subscription_id,
            "order_id": order_id,
            "plan_type": plan_type.value
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error simulating payment: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to simulate payment: {str(e)}"
        )


# Debug endpoint to check user subscriptions
@router.get("/debug/subscriptions")
async def get_user_subscriptions_debug(
    current_user: User = Depends(get_current_user)
):
    """Debug endpoint to check current user's subscriptions"""
    try:
        subscriptions = await Subscription.find({"user_id": str(current_user.id)}).to_list()
        payments = await Payment.find({"user_id": str(current_user.id)}).to_list()
        
        return {
            "user_id": str(current_user.id),
            "subscriptions": [sub.dict() for sub in subscriptions],
            "payments": [pay.dict() for pay in payments],
            "subscription_count": len(subscriptions),
            "payment_count": len(payments)
        }
    except Exception as e:
        logger.error(f"Error getting debug info: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get debug info: {str(e)}"
        )


# Payment History Endpoints
@router.get("/history")
async def get_payment_history(
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user)
):
    """Get user's payment history with pagination"""
    try:
        # Get payments for current user, sorted by newest first
        payments = await Payment.find(
            {"user_id": str(current_user.id)}
        ).sort([("_id", -1)]).skip(offset).limit(limit).to_list()
        
        # Get total count for pagination
        total_count = await Payment.find({"user_id": str(current_user.id)}).count()
        
        # Format payment data for frontend
        payment_history = []
        for payment in payments:
            payment_data = {
                "id": str(payment.id),
                "payment_id": payment.payment_id,
                "order_id": payment.order_id,
                "subscription_id": payment.subscription_id,
                "amount": payment.amount,
                "currency": payment.currency,
                "status": payment.status_code if payment.status_code else "unknown",
                "status_message": payment.status_message,
                "date": payment.payhere_date,
                "payment_method": payment.payment_method.dict() if payment.payment_method else None,
                "verified": payment.verified,
                "recurring": payment.recurring
            }
            payment_history.append(payment_data)
        
        return {
            "payments": payment_history,
            "total_count": total_count,
            "limit": limit,
            "offset": offset,
            "has_more": (offset + limit) < total_count
        }
        
    except Exception as e:
        logger.error(f"Error getting payment history: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get payment history: {str(e)}"
        )


@router.get("/subscription/analytics")
async def get_subscription_analytics(
    current_user: User = Depends(get_current_user)
):
    """Get subscription analytics and usage data"""
    try:
        # Get current active subscription
        active_subscription = await Subscription.find_one({
            "user_id": str(current_user.id),
            "status": SubscriptionStatus.ACTIVE,
            "active": True
        })
        
        if not active_subscription:
            return {
                "has_subscription": False,
                "plan_type": "standard",
                "message": "No active subscription found"
            }
        
        # Get payment history for this subscription
        subscription_payments = await Payment.find({
            "user_id": str(current_user.id),
            "subscription_id": active_subscription.subscription_id
        }).sort([("_id", -1)]).to_list()
        
        # Calculate analytics
        total_paid = sum(payment.amount for payment in subscription_payments if payment.verified)
        last_payment = subscription_payments[0] if subscription_payments else None
        
        # Calculate days since last payment
        days_since_payment = None
        if last_payment and last_payment.payhere_date:
            try:
                from dateutil.parser import parse
                last_payment_date = parse(last_payment.payhere_date)
                days_since_payment = (datetime.utcnow() - last_payment_date.replace(tzinfo=None)).days
            except:
                pass
        
        # Calculate next billing date (30 days from last payment)
        next_billing_date = None
        if active_subscription.next_payment_date:
            next_billing_date = active_subscription.next_payment_date.isoformat()
        elif last_payment and last_payment.payhere_date:
            try:
                from dateutil.parser import parse
                last_payment_date = parse(last_payment.payhere_date)
                next_payment_date = last_payment_date.replace(tzinfo=None) + timedelta(days=30)
                next_billing_date = next_payment_date.isoformat()
            except:
                pass
        
        return {
            "has_subscription": True,
            "subscription": {
                "id": active_subscription.subscription_id,
                "plan_type": active_subscription.plan_type.value if hasattr(active_subscription.plan_type, 'value') else str(active_subscription.plan_type).split('.')[-1],
                "status": active_subscription.status.value if hasattr(active_subscription.status, 'value') else str(active_subscription.status).split('.')[-1],
                "amount": active_subscription.amount,
                "currency": active_subscription.currency,
                "recurrence": active_subscription.recurrence,
                "created_date": active_subscription.created_date.isoformat() if active_subscription.created_date else None,
                "next_billing_date": next_billing_date,
                "cancel_at_period_end": getattr(active_subscription, 'cancel_at_period_end', False)
            },
            "analytics": {
                "total_payments": len(subscription_payments),
                "total_amount_paid": total_paid,
                "installments_paid": active_subscription.installments_paid,
                "days_since_last_payment": days_since_payment,
                "subscription_age_days": (datetime.utcnow() - active_subscription.created_date).days if active_subscription.created_date else None
            },
            "recent_payments": [
                {
                    "payment_id": payment.payment_id,
                    "amount": payment.amount,
                    "date": payment.payhere_date,
                    "status": payment.status_code if payment.status_code else "unknown"
                }
                for payment in subscription_payments[:5]  # Last 5 payments
            ]
        }
        
    except Exception as e:
        logger.error(f"Error getting subscription analytics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get subscription analytics: {str(e)}"
        )


@router.post("/subscription/pause")
async def pause_subscription(
    current_user: User = Depends(get_current_user)
):
    """Pause current subscription (will not renew at next billing cycle)"""
    try:
        # Find active subscription
        subscription = await Subscription.find_one({
            "user_id": str(current_user.id),
            "status": SubscriptionStatus.ACTIVE,
            "active": True
        })
        
        if not subscription:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No active subscription found"
            )
        
        # Mark subscription to cancel at period end
        subscription.cancel_at_period_end = True
        subscription.last_modified = datetime.utcnow()
        await subscription.save()
        
        logger.info(f"Subscription {subscription.subscription_id} marked for cancellation at period end")
        
        return {
            "status": "success",
            "message": "Subscription will be cancelled at the end of current billing period",
            "subscription_id": subscription.subscription_id,
            "cancel_at_period_end": True
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error pausing subscription: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to pause subscription: {str(e)}"
        )


@router.post("/subscription/resume")
async def resume_subscription(
    current_user: User = Depends(get_current_user)
):
    """Resume a paused subscription"""
    try:
        # Find subscription marked for cancellation
        subscription = await Subscription.find_one({
            "user_id": str(current_user.id),
            "status": SubscriptionStatus.ACTIVE,
            "active": True
        })
        
        if not subscription:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No active subscription found"
            )
        
        # Remove cancellation flag
        subscription.cancel_at_period_end = False
        subscription.last_modified = datetime.utcnow()
        await subscription.save()
        
        logger.info(f"Subscription {subscription.subscription_id} resumed - cancellation removed")
        
        return {
            "status": "success",
            "message": "Subscription will continue to renew automatically",
            "subscription_id": subscription.subscription_id,
            "cancel_at_period_end": False
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resuming subscription: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to resume subscription: {str(e)}"
        )


# Export router
__all__ = ["router"]